<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { request } from '../utils/axios'
import { showToast } from 'vant'

// 题目数据类型定义
interface Question {
  id: number
  question: string
  code: string
  options: string[]
  answer: string
  explanation: string
}

// 状态管理
const isLoading = ref(true)
const currentQuestion = ref<Question | null>(null)
const isAnswered = ref(false)
const selectedOption = ref<string | null>(null)
const showExplanation = ref(false)
const showExplanationBtnDisabled = ref(true)

// 加载题目
const loadQuestion = async () => {
  try {
    isLoading.value = true
    isAnswered.value = false
    selectedOption.value = null
    showExplanation.value = false
    showExplanationBtnDisabled.value = true
    
    // 调用API获取JS题目（使用正确的API路径和参数）
    const response = await request.get<any>( '/webhook/haiguitang', {
    params: {
        type: 'awesome-js',
        chat: ''
      }
    })
    
    // 解析API响应（根据实际API响应结构，code为200表示成功）
    if (response && response.code === 200 && response.data) {
      currentQuestion.value = {
        id: response.data.id,
        question: response.data.question,
        code: response.data.code, // 保留API返回的code字段值
        options: response.data.options,
        answer: response.data.answer,
        explanation: response.data.explanation
      }
    } else {
      showToast({
        message: response?.message || '获取题目失败，请稍后重试',
        type: 'fail'
      })
    }
  } catch (error) {
    showToast({
      message: '获取题目失败，请稍后重试',
      type: 'fail'
    })
    console.error('获取题目失败:', error)
  } finally {
    isLoading.value = false
  }
}

// 选择选项
const selectOption = (option: string) => {
  if (!isAnswered.value && currentQuestion.value) {
    isAnswered.value = true
    selectedOption.value = option
    showExplanationBtnDisabled.value = false
  }
}

// 切换解释显示
const toggleExplanation = () => {
  showExplanation.value = !showExplanation.value
}

// 获取下一题
const nextQuestion = () => {
  loadQuestion()
}

// 检查选项是否正确
const isOptionCorrect = (option: string) => {
  return currentQuestion.value?.answer === option
}

// 检查选项是否被选中
const isOptionSelected = (option: string) => {
  return selectedOption.value === option
}

// 获取选项的CSS类名
const getOptionClass = (option: string) => {
  const classes = ['option']
  
  if (isAnswered.value) {
    if (isOptionCorrect(option)) {
      classes.push('correct')
    } else if (isOptionSelected(option)) {
      classes.push('wrong')
    }
  }
  
  if (isOptionSelected(option)) {
    classes.push('selected')
  }
  
  return classes.join(' ')
}

// 初始化加载第一题
onMounted(() => {
  loadQuestion()
})
</script>

<template>
  <div class="quiz-container">
    <!-- 顶部导航 -->
    <van-nav-bar title="JavaScript趣味答题" fixed />
    
    <!-- 答题内容区域 -->
    <main class="quiz-content">
      <div class="card">
        <!-- 加载状态 -->
        <van-loading v-if="isLoading" size="48px" vertical>
          加载中...
        </van-loading>
        
        <!-- 题目内容 -->
        <div v-else-if="currentQuestion" class="question-content">
          <!-- 题目 -->
          <div class="question">
            <h3  style="font-weight: bold;">
                {{ currentQuestion.question }}
            </h3>
            代码如下：
          </div>
          
          <!-- 代码块 -->
          <div v-if="currentQuestion.code" class="code-block">
            <pre><code>{{ currentQuestion.code }}</code></pre>
          </div>
          
          <!-- 选项 -->
          <div class="options">
            <div
              v-for="(option, index) in currentQuestion.options"
              :key="index"
              :class="getOptionClass(option.charAt(0))"
              @click="selectOption(option.charAt(0))"
            >
              {{ option }}
            </div>
          </div>
          
          <!-- 解释 -->
          <div v-if="showExplanation" class="explanation">
            <h3 class="explanation-title">题目解析</h3>
            <p class="explanation-content">{{ currentQuestion.explanation }}</p>
          </div>
        </div>
        
        <!-- 加载失败 -->
        <div v-else class="error-message">
          <van-empty description="获取题目失败，请点击重新加载" />
          <van-button type="primary" @click="loadQuestion">重新加载</van-button>
        </div>
      </div>
    </main>
    
    <!-- 操作按钮 -->
    <footer class="button-area" v-if="currentQuestion && !isLoading">
      <van-button
        type="default"
        @click="toggleExplanation"
        :disabled="showExplanationBtnDisabled"
      >
        {{ showExplanation ? '隐藏解释' : '查看解释' }}
      </van-button>
      <van-button type="primary" @click="nextQuestion">
        下一题
      </van-button>
    </footer>
  </div>
</template>

<style scoped>
.quiz-container {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
  padding-bottom: 50px; /* 为底部导航栏留出空间 */
}

/* 答题内容区域 */
.quiz-content {
  flex: 1;
  overflow-y: auto;
  padding: 60px 16px 16px; /* 为顶部导航栏留出空间 */
}

/* 卡片样式 */
.card {
  background-color: white;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

/* 题目样式 */
.question {
  font-size: 18px;
  font-weight: 500;
  color: #323233;
  line-height: 1.5;
  margin-bottom: 24px;
}

/* 代码块样式 */
.code-block {
  background-color: #f5f5f5;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 20px;
  overflow-x: auto;
}

.code-block pre {
  margin: 0;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.5;
  color: #333;
}

.code-block code {
  background: none;
  padding: 0;
  color: inherit;
}

/* 选项样式 */
.options {
  margin-bottom: 20px;
}

.option {
  background-color: #f5f7fa;
  border: 2px solid #e4e7ed;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 16px;
  line-height: 1.5;
}

.option:hover:not(.selected):not(.correct):not(.wrong) {
  background-color: #ecf5ff;
  border-color: #c6e2ff;
}

.option.selected {
  border-color: #1989fa;
  background-color: #ecf5ff;
}

.option.correct {
  border-color: #67c23a;
  background-color: #f0f9eb;
}

.option.wrong {
  border-color: #f56c6c;
  background-color: #fef0f0;
}

/* 解释样式 */
.explanation {
  background-color: #f5f7fa;
  border-radius: 12px;
  padding: 16px;
  margin: 20px 0;
}

.explanation-title {
  font-size: 16px;
  font-weight: 600;
  color: #323233;
  margin-bottom: 12px;
}

.explanation-content {
  font-size: 14px;
  color: #606266;
  line-height: 1.5;
}

/* 错误信息样式 */
.error-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 0;
}

/* 按钮区域样式 */
.button-area {
  padding: 16px;
  display: flex;
  gap: 12px;
  background-color: white;
  border-top: 1px solid #ebedf0;
}

.button-area .van-button {
  flex: 1;
  border-radius: 24px;
  padding: 12px 0;
}
</style>