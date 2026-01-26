<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { request } from '../../../utils/axios'
import PageHeader from '../../../components/PageHeader.vue'

// 定义请求参数类型
export interface ApifoxModel {
  encoding?: string;
  /**
   * 词条名称
   */
  word: string;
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
  abstract: string;
  /**
   * 封面图 URL
   */
  cover: string;
  /**
   * 词条描述
   */
  description: string;
  has_other: boolean;
  /**
   * 百科详情链接
   */
  link: string;
  title: string;
  [property: string]: any;
}

// 加载状态
const loading = ref(false)
// 百科数据
const baikeData = ref<Data | null>(null)
// 错误信息
const error = ref<string>('')
// 内容加载完成状态（用于动画效果）
const isContentLoaded = ref(false)
// 词条名称输入
const wordInput = ref('')
// 热门词条列表
const hotWords = [
  '人工智能', '量子力学', '相对论', '区块链', '元宇宙',
  '云计算', '大数据', '物联网', '5G', '机器学习',
  '深度学习', '神经网络', '自然语言处理', '计算机视觉', '边缘计算','一二','布布'
]

/**
 * 搜索百科词条
 */
const searchBaike = async () => {
  if (!wordInput.value.trim()) {
    showToast({
      message: '请输入词条名称',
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
      word: wordInput.value.trim(),
      encoding: 'json'
    }
    
    // 发送请求
    const response = await request.get<ResponseModel>(
      '/v2/baike',
      { params },
      'https://60s.viki.moe'
    )
    
    if (response.code === 200) {
      baikeData.value = response.data
      // 延迟设置内容加载完成状态，以显示动画效果
      setTimeout(() => {
        isContentLoaded.value = true
      }, 100)
    } else {
      error.value = response.message || '获取百科信息失败'
      showToast({
        message: error.value,
        type: 'fail',
        duration: 1500
      })
    }
  } catch (err: any) {
    console.error('搜索百科词条失败:', err)
    error.value = '网络错误或者无该词条，请重试'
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
 * 选择热门词条
 */
const selectHotWord = (word: string) => {
  wordInput.value = word
  searchBaike()
}

/**
 * 打开百科详情链接
 */
const openBaikeLink = () => {
  if (!baikeData.value) return
  window.open(baikeData.value.link, '_blank')
}

/**
 * 打开原文链接
 */
const openSourceLink = () => {
  window.open('https://60s.viki.moe', '_blank')
}
// 图片是否加载成功
const imageLoaded = ref(true)
/**
 * 处理图片加载错误
 */
const handleImageError = (event: Event) => {
  const target = event.target as HTMLImageElement
  // 使用默认图片替代加载失败的图片
  target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMikiIHN0cm9rZS13aWR0aD0iMiIgbGluZWNhcD0icm91bmQiIGxpbmVqb2luPSJyb3VuZCI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiLz48cGF0aCBkPSJNOCwxMmEyLDIsMCwxLDEsNCwwLDIsMiwwLDEsMSwtNCwwWiIvPjwvc3ZnPg=='
  target.alt = '封面图片加载失败'
  imageLoaded.value = false
}

/**
 * 处理图片加载成功
 */
const handleImageLoad = () => {
  imageLoaded.value = true
}
// 页面加载时初始化
onMounted(() => {
  // 初始状态无需加载数据
})

</script>

<template>
  <div class="baike-container">
    <!-- 页面标题 -->
    <PageHeader title="百度百科词条" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 搜索区域 -->
      <div class="search-section">
        <van-field
          v-model="wordInput"
          placeholder="请输入词条名称"
          clearable
          @keyup.enter="searchBaike"
        />
        <van-button type="primary" size="small" @click="searchBaike" :loading="loading">
          搜索
        </van-button>
      </div>
      
      <!-- 热门词条 -->
      <div class="hot-words-section">
        <h3 class="section-subtitle">热门词条</h3>
        <div class="hot-words">
          <van-tag 
            v-for="word in hotWords" 
            :key="word"
            @click="selectHotWord(word)"
            class="word-tag"
          >
            {{ word }}
          </van-tag>
        </div>
      </div>
      
      <!-- 错误状态 -->
      <div v-if="error" class="error-state">
        <van-icon name="warning" size="48" color="#ff4d4f" />
        <p>{{ error }}</p>
        <van-button type="primary" size="small" @click="searchBaike">重新搜索</van-button>
      </div>
      
      <!-- 数据展示 -->
      <div v-else-if="baikeData" class="baike-content">
        <!-- 词条信息 -->
        <div class="section baike-info-section" :class="{ 'fade-in': isContentLoaded }">
          <div class="baike-header">
            <div class="baike-title">
              <h2>{{ baikeData.title }}</h2>
            </div>
            <!-- <div v-if="baikeData.cover" class="baike-cover">
              <img :src="baikeData.cover" :alt="baikeData.title" class="cover-image" @error="handleImageError" @load="handleImageLoad"/>
            </div> -->
                 <!-- 摘要信息 -->
        <div class="section abstract-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">词条摘要</h2>
          <!-- <div class="abstract-content"> -->
            <p class="abstract-text">{{ baikeData.abstract }}</p>
          <!-- </div> -->
        </div>
          </div>
        </div>
        
   
        
        <!-- 详细描述 -->
        <div class="section description-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">详细描述</h2>
          <div class="description-content">
            <p class="description-text">{{ baikeData.description }}</p>
          </div>
        </div>
        
        <!-- 操作按钮 -->
        <div class="section action-section" :class="{ 'fade-in': isContentLoaded }">
          <div class="action-buttons">
            <van-button type="primary" size="small" @click="openBaikeLink">
              查看百科详情
            </van-button>
            <van-button type="default" size="small" @click="openSourceLink">
              查看原文
            </van-button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.baike-container {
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

/* 搜索区域 */
.search-section {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  align-items: end;
}

.search-section .van-field {
  flex: 1;
}

/* 热门词条区域 */
.hot-words-section {
  margin-bottom: 24px;
}

.section-subtitle {
  font-size: 14px;
  font-weight: 600;
  color: #646566;
  margin: 0 0 12px 0;
}

.hot-words {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.word-tag {
  cursor: pointer;
  transition: all 0.3s ease;
}

.word-tag:hover {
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
}

.error-state p {
  font-size: 14px;
  color: #646566;
  margin: 0;
}

/* 百科内容 */
.baike-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 通用区块样式 */
.section {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.6s ease;
}

.section.fade-in {
  opacity: 1;
  transform: translateY(0);
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #323233;
  margin: 0 0 16px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

/* 词条信息 */
.baike-info-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.baike-header {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.baike-title {
  flex: 1;
}

.baike-title h2 {
  font-size: 24px;
  font-weight: 700;
  margin: 0;
  line-height: 1.4;
}

.baike-cover {
  flex-shrink: 0;
  width: 120px;
  height: 120px;
  border-radius: 12px;
  overflow: hidden;
  background-color: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
}

.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 摘要信息 */
.abstract-content {
  background-color: #f8f8f8;
  border-radius: 8px;
  padding: 16px;
  border-left: 4px solid #667eea;
}

.abstract-text {
  font-size: 15px;
  line-height: 1.6;
  color: #323233;
  margin: 0;
}

/* 详细描述 */
.description-content {
  background-color: #f8f8f8;
  border-radius: 8px;
  padding: 16px;
  border-left: 4px solid #764ba2;
}

.description-text {
  font-size: 14px;
  line-height: 1.8;
  color: #323233;
  margin: 0;
  white-space: pre-wrap;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
}

/* 适配移动端 */
@media (max-width: 480px) {
  .content-area {
    padding: 16px;
  }
  
  .section {
    padding: 16px;
  }
  
  .baike-header {
    flex-direction: column;
    gap: 16px;
  }
  
  .baike-title h2 {
    font-size: 20px;
  }
  
  .baike-cover {
    width: 100%;
    height: 200px;
  }
  
  .hot-words {
    justify-content: center;
  }
  
  .search-section {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-section .van-button {
    margin-top: 8px;
  }
  
  .action-buttons {
    flex-direction: column;
    gap: 8px;
  }
}
</style>