<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { request } from '../../../utils/axios'
import PageHeader from '../../../components/PageHeader.vue'

// 定义请求参数类型
export interface ApifoxModel {
  /**
   * 编码方式，支持 text/json/markdown
   */
  encoding?: string;
  /**
   * 容错 L、M、Q、H 默认 M
   */
  level?: string;
  /**
   * 尺寸，默认 256
   */
  size?: string;
  /**
   * URL/文本内容
   */
  text?: string;
  [property: string]: any;
}

// 定义响应数据类型
export interface ResponseModel {
  code: number;
  data: Data;
  message: string;
  [property: string]: any;
}

export interface Data {
  base64: string;
  data_uri: string;
  mime_type: string;
  text: string;
  [property: string]: any;
}

// 加载状态
const loading = ref(false)
// 二维码数据
const qrcodeData = ref<Data | null>(null)
// 错误信息
const error = ref<string>('')
// 内容加载完成状态（用于动画效果）
const isContentLoaded = ref(false)
// 文本输入
const textInput = ref('老江湖爱房间门')
// 二维码尺寸
const qrcodeSize = ref('256')
// 容错级别
const errorLevel = ref('M')
// 容错级别选项
const errorLevelOptions = [
  { value: 'L', text: '低 (7%)' },
  { value: 'M', text: '中 (15%)' },
  { value: 'Q', text: '较高 (25%)' },
  { value: 'H', text: '高 (30%)' }
]
// 常用文本类型
const commonTextTypes = [
  'https://github.com',
  'https://baidu.com',
  'https://google.com',
  'https://www.baidu.com',
  '老江湖爱房间门',
]

/**
 * 生成二维码
 */
const generateQrcode = async () => {
  if (!textInput.value.trim()) {
    showToast({
      message: '请输入文本或URL',
      type: 'fail',
      duration: 1500
    })
    return
  }

  try {
    loading.value = true
    error.value = ''
    isContentLoaded.value = false
    
    // 构建请求参数
    const params = {
      text: textInput.value.trim(),
      encoding: 'json',
      size: qrcodeSize.value,
      level: errorLevel.value
    }
    
    // 发送请求
    const response = await request.get<ResponseModel>(
      '/v2/qrcode',
      { params },
      'https://60s.viki.moe'
    )
    
    if (response.code === 200) {
      qrcodeData.value = response.data
      // 延迟设置内容加载完成状态，以显示动画效果
      setTimeout(() => {
        isContentLoaded.value = true
      }, 100)
      
      showToast({
        message: '二维码生成成功',
        type: 'success',
        duration: 1500
      })
    } else {
      error.value = response.message || '生成二维码失败'
      showToast({
        message: error.value,
        type: 'fail',
        duration: 1500
      })
    }
  } catch (err: any) {
    console.error('生成二维码失败:', err)
    error.value = err.message || '网络错误，请稍后重试'
    showToast({
      message: error.value,
      type: 'fail',
      duration: 1500
    })
  } finally {
    loading.value = false
  }
}

/**
 * 选择常用文本
 */
const selectCommonText = (text: string) => {
  textInput.value = text
  generateQrcode()
}

/**
 * 下载二维码
 */
const downloadQrcode = () => {
  if (!qrcodeData.value) return
  
  try {
    // 创建下载链接
    const link = document.createElement('a')
    link.href = qrcodeData.value.data_uri
    link.download = `qrcode-${Date.now()}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    showToast({
      message: '二维码下载成功',
      type: 'success',
      duration: 1500
    })
  } catch (err) {
    console.error('下载二维码失败:', err)
    showToast({
      message: '下载失败，请稍后重试',
      type: 'fail',
      duration: 1500
    })
  }
}

/**
 * 复制二维码数据
 */
const copyQrcode = () => {
  if (!qrcodeData.value) return
  
  try {
    navigator.clipboard.writeText(qrcodeData.value.data_uri)
      .then(() => {
        showToast({
          message: '二维码数据已复制',
          type: 'success',
          duration: 1500
        })
      })
      .catch(() => {
        showToast({
          message: '复制失败，请稍后重试',
          type: 'fail',
          duration: 1500
        })
      })
  } catch (err) {
    console.error('复制二维码失败:', err)
    showToast({
      message: '复制失败，请稍后重试',
      type: 'fail',
      duration: 1500
    })
  }
}

/**
 * 打开原文链接
 */
const openSourceLink = () => {
  window.open('https://60s.viki.moe', '_blank')
}

// 页面加载时初始化
onMounted(() => {
  // 初始状态生成默认二维码
  generateQrcode()
})

</script>

<template>
  <div class="qrcode-container">
    <!-- 页面标题 -->
    <PageHeader title="二维码生成" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 输入区域 -->
      <div class="section input-section">
        <h2 class="section-title">输入内容</h2>
        <van-field
          v-model="textInput"
          placeholder="请输入URL或文本内容"
          clearable
          :rows="3"
          type="textarea"
          @keyup.enter="generateQrcode"
        />
        <div class="action-buttons">
          <van-button type="primary" @click="generateQrcode" :loading="loading">
            生成二维码
          </van-button>
        </div>
      </div>
      
      <!-- 设置区域 -->
      <div class="section settings-section">
        <h2 class="section-title">二维码设置</h2>
        <div class="settings-grid">
          <div class="setting-item">
            <span class="setting-label">尺寸</span>
            <van-field
              v-model="qrcodeSize"
              type="number"
              placeholder="256"
              :min="128"
              :max="512"
              @change="qrcodeData && generateQrcode()"
            />
          </div>
          <div class="setting-item">
            <span class="setting-label">容错级别</span>
            <van-dropdown-menu>
              <van-dropdown-item
                v-model="errorLevel"
                :options="errorLevelOptions"
                @change="qrcodeData && generateQrcode()"
              />
            </van-dropdown-menu>
          </div>
        </div>
      </div>
      
      <!-- 常用内容 -->
      <div class="section common-texts-section">
        <h3 class="section-subtitle">常用内容</h3>
        <div class="common-texts">
          <van-tag 
            v-for="text in commonTextTypes" 
            :key="text"
            @click="selectCommonText(text)"
            class="text-tag"
          >
            {{ text }}
          </van-tag>
        </div>
      </div>
      
      <!-- 错误状态 -->
      <div v-if="error" class="error-state">
        <van-icon name="warning" size="48" color="#ff4d4f" />
        <p>{{ error }}</p>
        <van-button type="primary" size="small" @click="generateQrcode">重新生成</van-button>
      </div>
      
      <!-- 二维码展示 -->
      <div v-else-if="qrcodeData" class="qrcode-content">
        <!-- 二维码图片 -->
        <div class="section qrcode-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">二维码</h2>
          <div class="qrcode-display">
            <div class="qrcode-image-container">
              <img :src="qrcodeData.data_uri" :alt="qrcodeData.text" class="qrcode-image" />
            </div>
            <div class="qrcode-info">
              <p class="original-text">{{ qrcodeData.text }}</p>
            </div>
          </div>
          <div class="qrcode-actions">
            <van-button type="primary" size="small" @click="downloadQrcode">
              下载二维码
            </van-button>
            <van-button type="default" size="small" @click="copyQrcode">
              复制二维码数据
            </van-button>
          </div>
        </div>
        
        <!-- 原文跳转 -->
        <div class="source-link" :class="{ 'fade-in': isContentLoaded }">
          <van-button type="default" size="small" @click="openSourceLink">
            查看原文
          </van-button>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.qrcode-container {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
}

/* 主内容区 */
.content-area {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

/* 通用区块样式 */
.section {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  margin-bottom: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #323233;
  margin: 0 0 16px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

.section-subtitle {
  font-size: 14px;
  font-weight: 600;
  color: #646566;
  margin: 0 0 12px 0;
}

/* 输入区域 */
.input-section .van-field {
  margin-bottom: 16px;
}

.action-buttons {
  display: flex;
  justify-content: center;
}

/* 设置区域 */
.settings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.setting-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.setting-label {
  font-size: 14px;
  color: #646566;
  font-weight: 500;
}

/* 常用内容 */
.common-texts {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.text-tag {
  cursor: pointer;
  transition: all 0.3s ease;
}

.text-tag:hover {
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 错误状态 */
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 40vh;
  gap: 16px;
  text-align: center;
  background-color: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  margin-bottom: 20px;
}

.error-state p {
  font-size: 14px;
  color: #646566;
  margin: 0;
}

/* 二维码内容 */
.qrcode-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.qrcode-section {
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.6s ease;
}

.qrcode-section.fade-in {
  opacity: 1;
  transform: translateY(0);
}

.qrcode-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.qrcode-image-container {
  background-color: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.qrcode-image-container:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.qrcode-image {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
}

.qrcode-info {
  text-align: center;
  max-width: 400px;
}

.original-text {
  font-size: 14px;
  color: #646566;
  margin: 0;
  word-break: break-all;
  line-height: 1.4;
}

.qrcode-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

/* 原文跳转 */
.source-link {
  text-align: center;
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.6s ease;
}

.source-link.fade-in {
  opacity: 1;
  transform: translateY(0);
}

/* 适配移动端 */
@media (max-width: 480px) {
  .content-area {
    padding: 16px;
  }
  
  .section {
    padding: 16px;
  }
  
  .settings-grid {
    grid-template-columns: 1fr;
  }
  
  .common-texts {
    justify-content: center;
  }
  
  .qrcode-actions {
    flex-direction: column;
    gap: 8px;
  }
  
  .qrcode-image-container {
    padding: 16px;
  }
}
</style>