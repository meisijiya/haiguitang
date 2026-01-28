<script setup lang="ts">
import { ref, nextTick, onMounted } from 'vue'
import { request } from '../utils/axios'
import { showToast } from 'vant'
import { showDialog } from 'vant'

// 游戏状态
const isGameStarted = ref(false)
const messages = ref([
  {
    id: 1,
    content: '欢迎来到海龟汤游戏！点击下方「开始游戏」按钮开始你的推理之旅。',
    isUser: false
  }
])
const messageInput = ref('')
const sendBtnDisabled = ref(true)
const inputDisabled = ref(true)
const gameId = ref('')
const gameStatus = ref<number | null>(null) // 1-成功、2-失败、3-正在进行

// 游戏类别选择
const selectedCategory = ref<number>(0)
const showCategoryDialog = ref(false)
const categoryOptions = [
  { value: '1', label: '恐怖悬疑' },
  { value: '2', label: '日常搞笑' },
  { value: '3', label: '都市传说' },
  { value: '4', label: '科幻奇幻' },
  { value: '5', label: '历史人文' },
  { value: '6', label: '脑洞创意' }
]

// 聊天内容滚动到底部
const chatContentRef = ref<HTMLElement | null>(null)
const scrollToBottom = () => {
  nextTick(() => {
    if (chatContentRef.value) {
      chatContentRef.value.scrollTop = chatContentRef.value.scrollHeight
    }
  })
}

// 添加消息到聊天记录
const addMessage = (content: string, isUser: boolean = false) => {
  messages.value.push({
    id: Date.now(),
    content,
    isUser
  })
  scrollToBottom()
}

// 处理类别选择
const handleCategorySelect = (category: number) => {
  selectedCategory.value = category
  showCategoryDialog.value = false
  startGameWithCategory()
}

// 保存游戏状态到本地存储
const saveGameState = () => {
  const gameState = {
    isGameStarted: isGameStarted.value,
    selectedCategory: selectedCategory.value,
    messages: messages.value,
    gameId: gameId.value,
    gameStatus: gameStatus.value
  }
  localStorage.setItem('turtleSoupGameState', JSON.stringify(gameState))
}

// 从本地存储恢复游戏状态
const restoreGameState = () => {
  const savedState = localStorage.getItem('turtleSoupGameState')
  if (savedState) {
    try {
      const gameState = JSON.parse(savedState)
      isGameStarted.value = gameState.isGameStarted
      messages.value = gameState.messages
      gameId.value = gameState.gameId
      gameStatus.value = gameState.gameStatus
      
      // 根据游戏状态设置按钮和输入框状态
      if (isGameStarted.value) {
        sendBtnDisabled.value = false
        inputDisabled.value = false
      } else {
        sendBtnDisabled.value = true
        inputDisabled.value = true
      }
      
      // 如果游戏状态为1（成功）或2（失败），禁用输入框
      if (gameStatus.value === 1 || gameStatus.value === 2) {
        inputDisabled.value = true
        sendBtnDisabled.value = true
      }
    } catch (error) {
      console.error('恢复游戏状态失败:', error)
    }
  }
}

// 清除游戏状态
const clearGameState = () => {
  localStorage.removeItem('turtleSoupGameState')
  isGameStarted.value = false
  messages.value = [
    {
      id: 1,
      content: '欢迎来到海龟汤游戏！点击下方「开始游戏」按钮开始你的推理之旅。',
      isUser: false
    }
  ]
  gameId.value = ''
  gameStatus.value = null
  selectedCategory.value = 0
  sendBtnDisabled.value = true
  inputDisabled.value = true
  messageInput.value = ''
  showCategoryDialog.value = false
}

// 处理后端响应
const handleResponse = (response: any) => {
  if (response && response.data) {
    //如果code是402，交给全局拦截器处理
      if (response.data.code === 402) {
        return
      }
    try {
      
      // 解析data字段（JSON格式）
      const data = typeof response.data === 'string' ? JSON.parse(response.data) : response.data
      // 注意：响应中的状态字段是state而不是type，消息内容字段是data而不是message
      const type = parseInt(data.state) // 将字符串转换为数字
      const message = data.data
      
      gameStatus.value = type
      
      // 根据type值处理不同的游戏状态
      if (type === 3) {
        // 正在进行
        addMessage(message)
        isGameStarted.value = true
        sendBtnDisabled.value = false
        inputDisabled.value = false
        saveGameState()
      } else if (type === 1 || type === 2) {
        // 成功或失败
        addMessage(message)
        inputDisabled.value = true
        sendBtnDisabled.value = true
        
        // 显示游戏结束提示
        showDialog({
          title: type === 1 ? '游戏成功' : '游戏失败',
          message: message,
          confirmButtonText: '刷新界面',
          cancelButtonText: '稍后刷新',
          showCancelButton: true
        }).then(() => {
          // 点击刷新界面
          clearGameState()
        }).catch(() => {
          // 点击稍后刷新，保持当前结果展示
          saveGameState();
          //然后启用开始按钮，禁用结束按钮和输入框
          isGameStarted.value = false
          sendBtnDisabled.value = true
          inputDisabled.value = true
        })
      }
    } catch (error) {
      console.error('解析响应数据失败:', error)
      showToast({
        message: '请重试',
        type: 'fail'
      })
    }
  } else {
    showToast({
      message: '响应数据格式错误',
      type: 'fail'
    })
  }
}

// 开始游戏（带类别）
const startGameWithCategory = async () => {
  try {
    // 调用startHaiguitang接口
    const response = await request.post<any>('/haiguitang/start', {
      type: selectedCategory.value // 根据API文档，type为0
    })
  
    // 处理响应
    handleResponse(response)
  } catch (error) {
    showToast({
      message: '获取游戏题目失败，请稍后重试',
      type: 'fail'
    })
    isGameStarted.value = false
    sendBtnDisabled.value = true
    inputDisabled.value = true
  }
}

// 开始游戏
const startGame = () => {
  //重置游戏状态
  clearGameState()
  // 显示游戏类别选择弹窗
  showCategoryDialog.value = true
}

// 结束游戏
const endGame = async () => {
  try {
    // 调用endHaiguitang接口
    const response = await request.post<any>('/haiguitang/end')
    
    // 处理响应
    handleResponse(response)
  } catch (error) {
    showToast({
      message: '结束游戏失败，请稍后重试',
      type: 'fail'
    })
  }
}

// 发送消息
const sendMessage = async () => {
  const message = messageInput.value.trim()
  if (!message || !isGameStarted.value) return
  
  // 添加用户消息
  addMessage(message, true)
  const inputValue = messageInput.value
  messageInput.value = ''
  
  try {
    // 调用playHaiguitang接口
    const response = await request.post<any>('/haiguitang/playing', {
      chat: inputValue
    })
    
    // 处理响应
    handleResponse(response)
  } catch (error) {
    showToast({
      message: '获取回复失败，请稍后重试',
      type: 'fail'
    })
  }
}

// 监听输入框变化
const handleInputChange = () => {
  sendBtnDisabled.value = !messageInput.value.trim()
}

// 监听回车键
const handleKeyPress = (e: KeyboardEvent) => {
  if (e.key === 'Enter' && !sendBtnDisabled.value) {
    sendMessage()
  }
}
// 开始和结束按钮禁用
const endDisabled = () => {
  if(gameStatus.value === 3) {
    return false
  } else {
    return true
  }
}
// 组件挂载时恢复游戏状态
onMounted(() => {
  restoreGameState()
})
</script>

<template>
  <div class="turtle-soup-container">
    <!-- 游戏状态指示器 -->
    <div class="game-status-indicator" v-if="gameStatus">
      <div class="status-dot" :class="{
        'status-success': gameStatus === 1,
        'status-failed': gameStatus === 2,
        'status-playing': gameStatus === 3
      }"></div>
      <span class="status-text">{{
        gameStatus === 1 ? '游戏成功' :
        gameStatus === 2 ? '游戏失败' :
        gameStatus === 3 ? '游戏进行中' : ''
      }}</span>
    </div>
    
    <!-- 聊天内容区域 -->
    <main class="chat-content" ref="chatContentRef">
      <!-- 背景文字 -->
      <div class="background-text">爱你💗老蛋🥚</div>
      
      <div 
        v-for="message in messages" 
        :key="message.id"
        :class="[
          'chat-bubble',
          message.isUser ? 'user-bubble' : 'system-bubble'
        ]"
      >
        {{ message.content }}
      </div>
    </main>
    
    <!-- 输入区域 -->
    <footer class="input-area">
      <div class="button-group">
        <van-button 
          type="primary" 
          @click="startGame"
          :disabled="!endDisabled()"
        >
          开始游戏
        </van-button>
        <van-button 
          type="default" 
          @click="endGame"
          :disabled="endDisabled()"
        >
          结束游戏
        </van-button>
      </div>
      
      <div class="input-group">
        <van-field
          v-model="messageInput"
          placeholder="请输入你的问题或猜测..."
          :disabled="inputDisabled"
          @input="handleInputChange"
          @keypress="handleKeyPress"
        />
        <van-button 
          type="primary" 
          @click="sendMessage"
          :disabled="sendBtnDisabled"
        >
          发送
        </van-button>
      </div>
    </footer>
    
    <!-- 游戏类别选择弹窗 -->
    <van-dialog
      v-model:show="showCategoryDialog"
      title="选择游戏类别"
      :show-cancel-button="true"
      :show-confirm-button="false"
      cancel-button-text="取消"
      :close-on-click-overlay="true"
    >
      <div class="category-selector">
        <div 
          v-for="option in categoryOptions" 
          :key="option.value"
          class="category-option"
          @click="handleCategorySelect(Number(option.value))"
        >
          {{ option.label }}
        </div>
      </div>
    </van-dialog>
  </div>
</template>

<style scoped>
.turtle-soup-container {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
  padding-bottom: 50px; /* 为底部导航栏预留空间 */
}

/* 游戏状态指示器 */
.game-status-indicator {
  position: fixed;
  top: 0px;
  left: 0;
  right: 0;
  background-color: white;
  padding: 8px 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  border-bottom: 1px solid #ebedf0;
  z-index: 10;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.status-success {
  background-color: #67c23a;
  animation: pulse 2s infinite;
}

.status-failed {
  background-color: #f56c6c;
  animation: pulse 2s infinite;
}

.status-playing {
  background-color: #409eff;
  animation: pulse 2s infinite;
}

.status-text {
  font-size: 14px;
  font-weight: 500;
  color: #323233;
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.8;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

/* 聊天内容区域 */
.chat-content {
  flex: 1;
  overflow-y: auto;
  padding: 40px 16px; 
  display: flex;
  flex-direction: column;
  position: relative;
}

/* 背景文字样式 */
.background-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 50px;
  font-weight: bold;
  color: rgba(247, 36, 36, 0.03);
  z-index: 0;
  pointer-events: none;
  white-space: nowrap;
  user-select: none;
}

/* 聊天气泡样式 */
.chat-bubble {
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 18px;
  margin-bottom: 12px;
  position: relative;
  font-size: 14px;
  line-height: 1.5;
  z-index: 1;
}

.user-bubble {
  background-color: #1989fa;
  color: white;
  margin-left: auto;
  border-bottom-right-radius: 6px;
  align-self: flex-end;
}

.system-bubble {
  background-color: white;
  color: #323233;
  margin-right: auto;
  border-bottom-left-radius: 6px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  align-self: flex-start;
}

/* 输入区域样式 */
.input-area {
  background-color: white;
  padding: 12px 16px;
  border-top: 1px solid #ebedf0;
}

/* 按钮组样式 */
.button-group {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.button-group .van-button {
  flex: 1;
  border-radius: 20px;
}

/* 输入组样式 */
.input-group {
  display: flex;
  gap: 12px;
  align-items: center;
}

.input-group .van-field {
  flex: 1;
  border-radius: 20px;
  background-color: #f5f7fa;
  overflow: hidden;
}

.input-group .van-field__control {
  border-radius: 20px;
}

.input-group .van-button {
  border-radius: 20px;
  padding: 10px 24px;
}

/* 游戏类别选择弹窗样式 */
.category-selector {
  padding: 20px 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.category-option {
  background-color: #f5f7fa;
  padding: 12px 20px;
  border-radius: 12px;
  transition: all 0.3s ease;
  border: 1px solid #e4e7ed;
  font-size: 16px;
  color: #504544;
  text-align: center;
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.category-option:hover {
  background-color: #ecf5ff;
  border-color: #c6e2ff;
  color: #1989fa;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.category-option:active {
  background-color: #d9ecff;
  transform: translateY(0);
}
</style>