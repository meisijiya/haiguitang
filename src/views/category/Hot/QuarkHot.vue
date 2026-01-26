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
  [property: string]: any;
}

// 定义响应数据类型
export interface ResponseModel {
  code: number;
  data: Datum[];
  message: string;
  [property: string]: any;
}

export interface Image {
  description?: string;
  height: number;
  type: string;
  url: string;
  width: number;
  [property: string]: any;
}

export interface Datum {
  /**
   * 分类
   */
  category: string[];
  /**
   * 评论数
   */
  comment_count: number;
  /**
   * 内容
   */
  content: string;
  /**
   * 封面图
   */
  cover: string;
  /**
   * ID
   */
  id: string;
  /**
   * 图片列表
   */
  images: Image[];
  /**
   * 点赞数
   */
  like_count: number;
  /**
   * 链接
   */
  link: string;
  /**
   * 发布时间字符串
   */
  published: string;
  /**
   * 发布时间戳（13位）
   */
  published_at: number;
  /**
   * 分享数
   */
  share_count: number;
  /**
   * 来源
   */
  source: string;
  /**
   * 摘要
   */
  summary: string;
  /**
   * 标签
   */
  tags: string[];
  /**
   * 标题
   */
  title: string;
  [property: string]: any;
}

// 加载状态
const loading = ref(true)
// 夸克热点数据
const hotData = ref<Datum[]>([])
// 错误信息
const error = ref<string>('')
// 内容加载完成状态（用于动画效果）
const isContentLoaded = ref(false)

/**
 * 获取夸克热点数据
 */
const fetchQuarkHot = async () => {
  try {
    loading.value = true
    error.value = ''
    isContentLoaded.value = false
    
    // 构建请求参数
    const params = {
      encoding: 'json'
    }
    
    // 发送请求
    const response = await request.get<ResponseModel>(
      '/v2/quark',
      { params },
      'https://60s.viki.moe'
    )
    
    if (response.code === 200) {
      hotData.value = response.data
      // 延迟设置内容加载完成状态，以显示动画效果
      setTimeout(() => {
        isContentLoaded.value = true
      }, 100)
    } else {
      error.value = response.message || '获取热点数据失败'
      showToast({
        message: error.value,
        type: 'fail',
        duration: 1500
      })
    }
  } catch (err: any) {
    console.error('获取夸克热点失败:', err)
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
 * 打开热点链接
 */
const openHotLink = (link: string) => {
  window.open(link, '_blank')
}

/**
 * 打开原文链接
 */
const openSourceLink = () => {
  window.open('https://60s.viki.moe', '_blank')
}

/**
 * 格式化数字（如 1000 -> 1k）
 */
const formatNumber = (num: number): string => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k'
  }
  return num.toString()
}

// 页面加载时获取数据
onMounted(() => {
  fetchQuarkHot()
})

</script>

<template>
  <div class="quark-hot-container">
    <!-- 页面标题 -->
    <PageHeader title="夸克热点" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <van-loading type="spinner" color="#4A90E2" />
        <p>正在加载夸克热点...</p>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="error-state">
        <van-icon name="warning" size="48" color="#ff4d4f" />
        <p>{{ error }}</p>
        <van-button type="primary" size="small" @click="fetchQuarkHot">重新加载</van-button>
      </div>
      
      <!-- 数据展示 -->
      <div v-else-if="hotData.length > 0" class="hot-content">
        <!-- 热点列表 -->
        <div class="section hot-list-section" :class="{ 'fade-in': isContentLoaded }">
          <div class="hot-list">
            <div 
              v-for="(item, index) in hotData" 
              :key="item.id"
              class="hot-item"
              :class="{ 'fade-in': isContentLoaded }"
              :style="{ animationDelay: `${index * 0.1}s` }"
              @click="openHotLink(item.link)"
            >
              <!-- 封面图 -->
              <div v-if="item.cover" class="hot-cover">
                <img :src="item.cover" :alt="item.title" class="cover-image" />
              </div>
              
              <!-- 热点信息 -->
              <div class="hot-info">
                <!-- 标题 -->
                <h3 class="hot-title">{{ item.title }}</h3>
                
                <!-- 摘要 -->
                <p v-if="item.summary" class="hot-summary">{{ item.summary }}</p>
                
                <!-- 标签 -->
                <div v-if="item.tags && item.tags.length > 0" class="hot-tags">
                  <van-tag 
                    v-for="(tag, tagIndex) in item.tags.slice(0, 3)" 
                    :key="tagIndex"
                    plain
                    type="primary"
                  >
                    {{ tag }}
                  </van-tag>
                </div>
                
                <!-- 元数据 -->
                <div class="hot-meta">
                  <div class="meta-item">
                    <van-icon name="good-job-o" size="14" />
                    <span>{{ formatNumber(item.like_count) }}</span>
                  </div>
                  <div class="meta-item">
                    <van-icon name="chat-o" size="14" />
                    <span>{{ formatNumber(item.comment_count) }}</span>
                  </div>
                  <div class="meta-item">
                    <van-icon name="share-o" size="14" />
                    <span>{{ formatNumber(item.share_count) }}</span>
                  </div>
                  <div class="meta-item source">
                    <van-icon name="info-o" size="14" />
                    <span>{{ item.source }}</span>
                  </div>
                </div>
              </div>
              
              <!-- 操作按钮 -->
              <div class="hot-actions">
                <van-icon name="arrow" size="16" color="#969799" />
              </div>
            </div>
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
.quark-hot-container {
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

/* 加载状态 */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 60vh;
  gap: 16px;
}

.loading-state p {
  font-size: 14px;
  color: #646566;
  margin: 0;
}

/* 错误状态 */
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 60vh;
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

/* 热点内容 */
.hot-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 通用区块样式 */
.section {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.6s ease;
}

.section.fade-in {
  opacity: 1;
  transform: translateY(0);
}

/* 热点列表 */
.hot-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.hot-item {
  display: flex;
  gap: 16px;
  padding: 16px;
  background-color: #f8f8f8;
  border-radius: 12px;
  transition: all 0.3s ease;
  cursor: pointer;
  opacity: 0;
  transform: translateY(20px);
  animation: fadeInUp 0.6s ease forwards;
}

@keyframes fadeInUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.hot-item:hover {
  background-color: #f0f0f0;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* 封面图 */
.hot-cover {
  flex-shrink: 0;
  width: 120px;
  height: 90px;
  border-radius: 8px;
  overflow: hidden;
  background-color: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 热点信息 */
.hot-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.hot-title {
  font-size: 16px;
  font-weight: 600;
  color: #323233;
  margin: 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.hot-summary {
  font-size: 13px;
  color: #646566;
  margin: 0;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 标签 */
.hot-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

/* 元数据 */
.hot-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #969799;
}

.meta-item.source {
  margin-left: auto;
}

/* 操作按钮 */
.hot-actions {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  color: #969799;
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
  
  .hot-item {
    flex-direction: column;
    gap: 12px;
  }
  
  .hot-cover {
    width: 100%;
    height: 160px;
  }
  
  .hot-info {
    width: 100%;
  }
  
  .hot-actions {
    align-self: flex-end;
    margin-top: 8px;
  }
  
  .hot-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }
  
  .meta-item.source {
    margin-left: 0;
  }
}
</style>
