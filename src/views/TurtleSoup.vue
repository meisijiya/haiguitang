<script setup lang="ts">
import { ref, nextTick } from 'vue'
import { request } from '../utils/axios'
import { showToast } from 'vant'
import { showDialog } from 'vant'
// 生成UUID的函数
const generateUUID = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  } else {
    // 手动实现UUID v4生成
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0
      const v = c == 'x' ? r : (r & 0x3 | 0x8)
      return v.toString(16)
    })
  }
}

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
// 游戏类别选择
const selectedCategory = ref<string>('')
const showCategoryDialog = ref(false)
const categoryOptions = [
  { value: '恐怖悬疑', label: '恐怖悬疑' },
  { value: '日常搞笑', label: '日常搞笑' },
  { value: '都市传说', label: '都市传说' },
  { value: '科幻奇幻', label: '科幻奇幻' },
  { value: '历史人文', label: '历史人文' },
  { value: '脑洞创意', label: '脑洞创意' }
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
const handleCategorySelect = (category: string) => {
  selectedCategory.value = category
  showCategoryDialog.value = false
  startGameWithCategory()
}

// 开始游戏（带类别）
const startGameWithCategory = async () => {
  try {
    isGameStarted.value = true
    sendBtnDisabled.value = false
    inputDisabled.value = false
    gameId.value = generateUUID()
    
    // 添加用户选择的类别信息到聊天记录
    addMessage(`你选择了${selectedCategory.value}类别，游戏开始！`)
    
    // 调用API获取海龟汤题目，包含游戏类别
    const response = await request.get<any>('/webhook/haiguitang', {
      params: {
        type: 'haiguitang',
        id: gameId.value,
        chat: `开始游戏`,
        tang_type: selectedCategory.value
      }
    })
    
    // 解析API响应
    if (response && response.output) {
      addMessage(response.output)
    } else {
      addMessage('游戏开始！这是一个关于海龟汤的故事...')
    }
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
  // 显示游戏类别选择弹窗
  showCategoryDialog.value = true
}

// 结束游戏
const endGame = async () => {
  isGameStarted.value = false
  sendBtnDisabled.value = true
  inputDisabled.value = true
  messageInput.value = ''
      // 调用API获取海龟汤题目
  const response = await request.get<any>( '/webhook/haiguitang', {
      params: {
        type: 'haiguitang',
        id: gameId.value,
        chat: '告诉我答案，并结束游戏'
      }
    })
  // 解析API响应
  if (response && response.output) {
    // addMessage(response.output)
    // 显示弹窗提示游戏结束
    showDialog({
      title: '游戏结束',
      message: response.output,
      confirmButtonText: '确定'
    }).then(() => {
      // 点击确定后重置聊天记录
      messages.value = [
        {
          id: 1,
          content: '欢迎来到海龟汤游戏！点击下方「开始游戏」按钮开始你的推理之旅。',
          isUser: false
        }
      ]
    })
  }

  // // 重置聊天记录
  // messages.value = [
  //   {
  //     id: 1,
  //     content: '欢迎来到海龟汤游戏！点击下方「开始游戏」按钮开始你的推理之旅。',
  //     isUser: false
  //   }
  // ]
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
    // 调用API获取回复
    const response = await request.get<any>( '/webhook/haiguitang', {
      params: {
        type: 'haiguitang',
        id: gameId.value,
        chat: inputValue
      }
    })
    
    // 解析API响应
    if (response && response.output) {
      addMessage(response.output)
    } else {
      // 如果API返回格式不符合预期，使用默认回复
      const responses = [
        '是的',
        '不是',
        '与此无关',
        '请再仔细想想',
        '你接近真相了',
        '这个问题很关键'
      ]
      const randomResponse = responses[Math.floor(Math.random() * responses.length)] || '是的'
      addMessage(randomResponse)
    }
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
</script>

<template>
  <div class="turtle-soup-container">
    <!-- 聊天内容区域 -->
    <main class="chat-content" ref="chatContentRef">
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
          :disabled="isGameStarted"
        >
          开始游戏
        </van-button>
        <van-button 
          type="default" 
          @click="endGame"
          :disabled="!isGameStarted"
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
          @click="handleCategorySelect(option.value)"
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
}

/* 聊天内容区域 */
.chat-content {
  flex: 1;
  overflow-y: auto;
  padding: 80px 16px 16px; /* 为顶部导航栏留出空间 */
  display: flex;
  flex-direction: column;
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