<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { showToast } from 'vant'
import { request } from '../../../utils/axios'
import PageHeader from '../../../components/PageHeader.vue'

// 翻译请求参数接口
export interface TranslateRequest {
  /**
   * 编码方式，支持 text/json/markdown
   */
  encoding?: string
  /**
   * 源语言类型，可通过 `/fanyi/langs` 查询，默认 auto，即自动检测
   */
  from?: string
  text: string
  /**
   * 目标语言类型，可通过 `/fanyi/langs` 查询，默认 auto，源语言为中文则目标为英文，否则目标为中文
   */
  to?: string
  [property: string]: any
}

// 翻译响应接口
export interface TranslateResponse {
  code: number
  data: Data
  message: string
  [property: string]: any
}

export interface Data {
  source: Source
  target: Target
  [property: string]: any
}

export interface Source {
  pronounce: string
  text: string
  type: string
  type_desc: string
  [property: string]: any
}

export interface Target {
  pronounce: string
  text: string
  type: string
  type_desc: string
  [property: string]: any
}

// 语言列表接口
export interface Language {
  code: string
  name: string
}

// 表单数据
const formData = reactive<TranslateRequest>({
  text: '',
  from: 'auto',
  to: 'auto',
  encoding: 'json'
})

// 响应数据
const translateData = ref<Data | null>(null)
const loading = ref(false)
const error = ref<string>('')
const isContentLoaded = ref(false)

// 语言列表
const languages = ref<Language[]>([
  { code: 'auto', name: '自动检测' },
  { code: 'zh', name: '中文' },
  { code: 'en', name: '英语' },
  { code: 'ja', name: '日语' },
  { code: 'ko', name: '韩语' },
  { code: 'fr', name: '法语' },
  { code: 'de', name: '德语' },
  { code: 'es', name: '西班牙语' },
  { code: 'ru', name: '俄语' },
  { code: 'ar', name: '阿拉伯语' },
  { code: 'pt', name: '葡萄牙语' },
  { code: 'it', name: '意大利语' },
  { code: 'nl', name: '荷兰语' },
  { code: 'pl', name: '波兰语' },
  { code: 'tr', name: '土耳其语' }
])

// 常用翻译示例
const commonExamples = [
  'Hello, how are you?',
  '你好，世界！',
  'I love programming.',
  '今天天气真好。',
  'What time is it?',
  '我想吃中国菜。',
  'Happy birthday!',
  '祝你好运！'
]

// 提交翻译
const submitTranslate = async () => {
  // 验证表单
  if (!formData.text.trim()) {
    showToast({
      message: '请输入要翻译的文本',
      type: 'fail',
      duration: 1500
    })
    return
  }

  try {
    loading.value = true
    error.value = ''
    isContentLoaded.value = false
    const params = {
      ...formData,
      encoding: formData.encoding || 'json'
    }
    // 调用API
    const response = await request.get<TranslateResponse>('/v2/fanyi', {
      params
    },'https://60s.viki.moe')

    if (response.code === 200 && response.data) {
      translateData.value = response.data
      // 延迟设置内容加载完成状态，以显示动画效果
      setTimeout(() => {
        isContentLoaded.value = true
      }, 100)
      showToast({
        message: '翻译完成',
        type: 'success',
        duration: 1500
      })
    } else {
      showToast({
        message: response.message || '翻译失败',
        type: 'fail',
        duration: 1500
      })
      error.value = response.message || '翻译失败'
    }
  } catch (err) {
    console.error('翻译失败:', err)
    showToast({
      message: '网络错误，请稍后重试',
      type: 'fail',
      duration: 1500
    })
    error.value = '网络错误，请稍后重试'
  } finally {
    loading.value = false
  }
}

// 交换语言
const swapLanguages = () => {
  if (formData.from !== 'auto' && formData.to !== 'auto') {
    const temp = formData.from
    formData.from = formData.to
    formData.to = temp
    // 如果有翻译结果，也交换显示
    if (translateData.value) {
      const tempSource = { ...translateData.value.source }
      translateData.value.source = {
        ...translateData.value.target,
        text: formData.text
      }
      translateData.value.target = tempSource
    }
  } else if (formData.from === 'auto' && formData.to !== 'auto') {
    formData.from = formData.to
    formData.to = 'auto'
  } else if (formData.from !== 'auto' && formData.to === 'auto') {
    formData.to = formData.from
    formData.from = 'auto'
  }
}

// 清空输入
const clearInput = () => {
  formData.text = ''
  translateData.value = null
  error.value = ''
  isContentLoaded.value = false
}

// 复制结果
const copyResult = () => {
  if (translateData.value) {
    navigator.clipboard.writeText(translateData.value.target.text)
      .then(() => {
        showToast({
          message: '已复制到剪贴板',
          type: 'success',
          duration: 1500
        })
      })
      .catch(() => {
        showToast({
          message: '复制失败',
          type: 'fail',
          duration: 1500
        })
      })
  }
}

// 使用示例
const useExample = (example: string) => {
  formData.text = example
  submitTranslate()
}

// 计算属性：获取源语言名称
const sourceLanguageName = computed(() => {
  if (!translateData.value) return ''
  const lang = languages.value.find(l => l.code === translateData.value!.source.type)
  return lang?.name || translateData.value!.source.type
})

// 计算属性：获取目标语言名称
const targetLanguageName = computed(() => {
  if (!translateData.value) return ''
  const lang = languages.value.find(l => l.code === translateData.value!.target.type)
  return lang?.name || translateData.value!.target.type
})

// 页面加载时初始化
onMounted(() => {
  // 初始状态无需加载数据
})
</script>

<template>
  <div class="translate-container">
    <PageHeader title="在线翻译" />
    
    <main class="translate-content">
      <!-- 表单区域 -->
      <section class="form-section">
        <h2 class="section-title">翻译</h2>
        
        <!-- 语言选择 -->
        <div class="language-selector">
          <div class="language-item">
            <label class="language-label">源语言</label>
            <select v-model="formData.from" class="language-select">
              <option v-for="lang in languages" :key="lang.code" :value="lang.code">
                {{ lang.name }}
              </option>
            </select>
          </div>
          
          <div class="swap-button" @click="swapLanguages">
            <van-icon name="exchange" size="20" />
          </div>
          
          <div class="language-item">
            <label class="language-label">目标语言</label>
            <select v-model="formData.to" class="language-select">
              <option v-for="lang in languages" :key="lang.code" :value="lang.code">
                {{ lang.name }}
              </option>
            </select>
          </div>
        </div>
        
        <!-- 输入区域 -->
        <div class="input-section">
          <van-field
            v-model="formData.text"
            type="textarea"
            rows="4"
            placeholder="请输入要翻译的文本"
            clearable
            @keyup.enter.ctrl="submitTranslate"
          />
        </div>
        
        <!-- 操作按钮 -->
        <div class="action-buttons">
          <van-button 
            type="default" 
            class="clear-btn" 
            @click="clearInput"
          >
            清空
          </van-button>
          <van-button 
            type="primary" 
            class="translate-btn" 
            @click="submitTranslate"
            :loading="loading"
          >
            翻译
          </van-button>
        </div>
        
        <!-- 常用示例 -->
        <div class="examples-section">
          <h3 class="section-subtitle">常用示例</h3>
          <div class="examples">
            <van-tag 
              v-for="(example, index) in commonExamples" 
              :key="index"
              @click="useExample(example)"
              class="example-tag"
            >
              {{ example }}
            </van-tag>
          </div>
        </div>
      </section>
      
      <!-- 结果区域 -->
      <section v-if="translateData" class="result-section" :class="{ 'fade-in': isContentLoaded }">
        <h2 class="section-title">翻译结果</h2>
        
        <div class="result-card">
          <!-- 源语言信息 -->
          <div class="source-info">
            <div class="language-info">
              <span class="language-tag">{{ sourceLanguageName }}</span>
              <span v-if="translateData.source.pronounce" class="pronounce">{{ translateData.source.pronounce }}</span>
            </div>
            <p class="source-text">{{ translateData.source.text }}</p>
          </div>
          
          <!-- 分隔线 -->
          <div class="divider">
            <van-icon name="arrow-down" size="16" />
          </div>
          
          <!-- 目标语言信息 -->
          <div class="target-info">
            <div class="language-info">
              <span class="language-tag">{{ targetLanguageName }}</span>
              <span v-if="translateData.target.pronounce" class="pronounce">{{ translateData.target.pronounce }}</span>
              <van-button 
                type="default" 
                size="small" 
                class="copy-btn" 
                @click="copyResult"
              >
                复制
              </van-button>
            </div>
            <p class="target-text">{{ translateData.target.text }}</p>
          </div>
        </div>
      </section>
      
      <!-- 错误状态 -->
      <section v-if="error" class="error-section">
        <div class="error-card">
          <van-icon name="warning" size="32" color="#ff4d4f" />
          <p>{{ error }}</p>
          <van-button type="primary" size="small" @click="submitTranslate">重新翻译</van-button>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.translate-container {
  padding-bottom: 60px;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
}

.translate-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 表单区域 */
.form-section {
  background-color: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
  margin: 0 0 20px 0;
  text-align: center;
}

/* 语言选择 */
.language-selector {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.language-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.language-label {
  font-size: 13px;
  font-weight: 500;
  color: #646566;
}

.language-select {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  color: #323233;
  background-color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2396999' d='M6 9L1 4h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  padding-right: 36px;
}

.language-select:hover {
  border-color: #1890FF;
}

.language-select:focus {
  outline: none;
  border-color: #1890FF;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.1);
}

.swap-button {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #f0f2f5;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.swap-button:hover {
  background-color: #e0e2e5;
  transform: rotate(180deg);
}

/* 输入区域 */
.input-section {
  margin-bottom: 20px;
}

.input-section .van-field__control {
  min-height: 120px;
  resize: vertical;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.clear-btn {
  padding: 12px;
  flex: 1;
}

.translate-btn {
  padding: 12px;
  flex: 2;
}

/* 常用示例 */
.examples-section {
  margin-top: 8px;
}

.section-subtitle {
  font-size: 14px;
  font-weight: 600;
  color: #646566;
  margin: 0 0 12px 0;
}

.examples {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.example-tag {
  cursor: pointer;
  transition: all 0.3s ease;
}

.example-tag:hover {
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 结果区域 */
.result-section {
  background-color: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.6s ease;
}

.result-section.fade-in {
  opacity: 1;
  transform: translateY(0);
}

.result-card {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 源语言信息 */
.source-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.language-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.language-tag {
  background-color: #f0f2f5;
  color: #323233;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 500;
}

.pronounce {
  font-size: 13px;
  color: #969799;
  font-style: italic;
}

.copy-btn {
  margin-left: auto;
}

.source-text {
  font-size: 15px;
  line-height: 1.6;
  color: #323233;
  margin: 0;
  padding: 16px;
  background-color: #f9f9f9;
  border-radius: 12px;
  border-left: 4px solid #1890FF;
}

/* 分隔线 */
.divider {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px 0;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background-color: #f0f0f0;
}

.divider::before {
  margin-right: 12px;
}

.divider::after {
  margin-left: 12px;
}

/* 目标语言信息 */
.target-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.target-text {
  font-size: 15px;
  line-height: 1.6;
  color: #323233;
  margin: 0;
  padding: 16px;
  background-color: #f9f9f9;
  border-radius: 12px;
  border-left: 4px solid #52C41A;
  font-weight: 500;
}

/* 错误状态 */
.error-section {
  margin-top: 20px;
}

.error-card {
  background-color: white;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  text-align: center;
}

.error-card p {
  font-size: 14px;
  color: #646566;
  margin: 0;
}

/* 适配移动端 */
@media (max-width: 480px) {
  .translate-content {
    padding: 16px;
    gap: 20px;
  }
  
  .form-section,
  .result-section {
    padding: 20px;
  }
  
  .language-selector {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  
  .swap-button {
    align-self: center;
  }
  
  .action-buttons {
    flex-direction: column;
    gap: 8px;
  }
  
  .examples {
    justify-content: center;
  }
  
  .language-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .copy-btn {
    margin-left: 0;
    align-self: flex-start;
  }
}
</style>