<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { showToast } from 'vant'
import axios from 'axios'
import PageHeader from '../../../components/PageHeader.vue'

const loading = ref(true)
const newsData = ref<any>(null)
const error = ref<string>('')
const isContentLoaded = ref(false)

/**
 * 定义响应数据类型
 */
interface NewsResponse {
  code: number
  message: string
  data: {
    date: string
    news: string[]
    cover: string
    tip: string
    image: string
    link: string
    created: string
    created_at: number
    updated: string
    updated_at: number
    day_of_week: string
    lunar_date: string
    api_updated: string
    api_updated_at: number
  }
}

/**
 * 获取 60 秒读懂世界数据
 */
const fetchNewsData = async () => {
  try {
    loading.value = true
    error.value = ''
    
    const response = await axios.get<NewsResponse>('https://60s.viki.moe/v2/60s', {
      timeout: 10000 // 10秒超时
    })
    
    if (response.data.code === 200) {
      newsData.value = response.data.data
      // 模拟内容加载完成，用于动画效果
      setTimeout(() => {
        isContentLoaded.value = true
      }, 300)
    } else {
      error.value = '获取数据失败'
      showToast({
        message: '获取数据失败',
        type: 'fail',
        duration: 2000
      })
    }
  } catch (err) {
    console.error('获取 60 秒读懂世界数据失败:', err)
    error.value = '网络错误，请稍后重试'
    showToast({
      message: '网络错误，请稍后重试',
      type: 'fail',
      duration: 2000
    })
  } finally {
    loading.value = false
  }
}

/**
 * 格式化日期
 */
const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })
}

/**
 * 处理内容中的列表项
 */
const processContent = (news: string[]): string[] => {
  // 直接返回新闻数组，确保过滤空项
  return news.filter(item => item.trim())
}

/**
 * 计算内容项数量
 */
const contentItemCount = computed(() => {
  if (!newsData.value || !newsData.value.news) return 0
  return processContent(newsData.value.news).length
})

/**
 * 处理链接点击，在新页面打开
 */
const handleLinkClick = (event: MouseEvent) => {
  const target = event.target as HTMLElement
  if (target.tagName === 'A' || target.closest('a')) {
    event.preventDefault()
    const anchorElement = target.tagName === 'A' ? target as HTMLAnchorElement : target.closest('a') as HTMLAnchorElement
    if (anchorElement && anchorElement.href) {
      window.open(anchorElement.href, '_blank', 'noopener,noreferrer')
    }
  }
}

/**
 * 页面加载时获取数据
 */
onMounted(() => {
  fetchNewsData()
})
</script>

<template>
  <div class="sixty-seconds-container">
    <!-- 页面标题 -->
    <PageHeader title="每天 60 秒读懂世界" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner">
          <div class="spinner"></div>
        </div>
        <p>正在加载最新资讯...</p>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="error-state">
        <div class="error-icon">
          <van-icon name="warning" size="48" color="#ff4d4f" />
        </div>
        <h3>加载失败</h3>
        <p>{{ error }}</p>
        <van-button 
          type="primary" 
          size="large" 
          @click="fetchNewsData"
          class="retry-button"
        >
          重新加载
        </van-button>
      </div>
      
      <!-- 空数据状态 -->
      <div v-else-if="!newsData" class="empty-state">
        <div class="empty-icon">
          <van-icon name="info-o" size="48" color="#999" />
        </div>
        <h3>暂无数据</h3>
        <p>当前没有可用的资讯数据</p>
        <van-button 
          type="default" 
          size="large" 
          @click="fetchNewsData"
          class="refresh-button"
        >
          刷新数据
        </van-button>
      </div>
      
      <!-- 数据展示 -->
      <div 
        v-else 
        class="news-content"
        :class="{ 'content-loaded': isContentLoaded }"
        @click="handleLinkClick"
      >
        <!-- 头部信息 -->
        <div class="news-header">
          <div class="news-date">
            <van-icon name="calendar" size="16" />
            <span>{{ formatDate(newsData.date) }}</span>
          </div>
          <div class="news-stats">
            <span class="stat-item">
              <van-icon name="clock" size="14" />
              <span>{{ newsData.day_of_week }} {{ newsData.lunar_date }}</span>
            </span>
            <span class="stat-item">
              <van-icon name="list" size="14" />
              <span>{{ contentItemCount }} 条资讯</span>
            </span>
          </div>
        </div>
        
        <!-- 每日提示 -->
        <div class="news-tip-section">
          <div class="tip-icon">
            <van-icon name="lightbulb-o" size="20" color="#1989fa" />
          </div>
          <p class="tip-content">{{ newsData.tip }}</p>
        </div>
        
        <!-- 内容标题 -->
        <div class="news-title-section">
          <h2 class="news-title">今日资讯摘要</h2>
          <div class="title-decoration"></div>
        </div>
        
        <!-- 内容列表 -->
        <div class="news-list-container">
          <ul class="news-list">
            <li 
              v-for="(item, index) in processContent(newsData.news)" 
              :key="index"
              class="news-item"
              :style="{ animationDelay: `${index * 0.1}s` }"
            >
              <div class="item-number">
                {{ index + 1 }}
              </div>
              <div class="item-content">
                <p>{{ item }}</p>
              </div>
            </li>
          </ul>
        </div>
        
        <!-- 底部信息 -->
        <div class="news-footer">
          <div class="footer-content">
            <a 
              :href="newsData.link" 
              target="_blank" 
              rel="noopener noreferrer"
              class="source-link"
            >
              <van-icon name="link" size="14" />
              <span>查看原文</span>
            </a>
            <div class="footer-note">
              <p>📰 每天 60 秒，快速了解世界动态</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.sixty-seconds-container {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

/* 页面标题 */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background-color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  position: sticky;
  top: 0;
  z-index: 10;
}

.back-button {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: #f5f5f5;
  cursor: pointer;
  transition: all 0.3s ease;
}

.back-button:hover {
  background-color: #e0e0e0;
  transform: scale(1.05);
}

.page-header h1 {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
  margin: 0;
}

.placeholder {
  width: 40px;
}

/* 主内容区 */
.content-area {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  scroll-behavior: smooth;
}

/* 加载状态 */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 60vh;
  gap: 20px;
}

.loading-spinner {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #1989fa;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-state p {
  font-size: 16px;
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
  padding: 0 20px;
}

.error-icon {
  margin-bottom: 8px;
}

.error-state h3 {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
  margin: 0;
}

.error-state p {
  font-size: 14px;
  color: #646566;
  margin: 0;
  line-height: 1.5;
}

.retry-button {
  margin-top: 8px;
  min-width: 120px;
}

/* 空数据状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 60vh;
  gap: 16px;
  text-align: center;
  padding: 0 20px;
}

.empty-icon {
  margin-bottom: 8px;
}

.empty-state h3 {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
  margin: 0;
}

.empty-state p {
  font-size: 14px;
  color: #646566;
  margin: 0;
  line-height: 1.5;
}

.refresh-button {
  margin-top: 8px;
  min-width: 120px;
}

/* 新闻内容 */
.news-content {
  background-color: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.6s ease;
}

.news-content.content-loaded {
  opacity: 1;
  transform: translateY(0);
}

/* 新闻头部信息 */
.news-header {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 32px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.news-date {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 500;
  color: #323233;
}

.news-stats {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #646566;
}

/* 每日提示区域 */
.news-tip-section {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 32px;
  padding: 16px;
  background-color: #f0f8ff;
  border-radius: 12px;
  border-left: 4px solid #1989fa;
}

.tip-icon {
  flex-shrink: 0;
}

.tip-content {
  font-size: 16px;
  line-height: 1.5;
  color: #323233;
  margin: 0;
  font-style: italic;
}

/* 新闻标题区域 */
.news-title-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 32px;
  gap: 12px;
}

.news-title {
  font-size: 24px;
  font-weight: 700;
  color: #323233;
  margin: 0;
  text-align: center;
  line-height: 1.2;
}

.title-decoration {
  width: 60px;
  height: 4px;
  background-color: #1989fa;
  border-radius: 2px;
}

/* 新闻列表容器 */
.news-list-container {
  margin-bottom: 32px;
}

/* 新闻列表 */
.news-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 新闻项 */
.news-item {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 16px;
  background-color: #f9f9f9;
  border-radius: 12px;
  border-left: 4px solid #1989fa;
  transition: all 0.4s ease;
  opacity: 0;
  transform: translateX(-20px);
  animation: slideIn 0.6s ease forwards;
}

@keyframes slideIn {
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.news-item:hover {
  background-color: #f0f8ff;
  transform: translateX(8px);
  box-shadow: 0 4px 12px rgba(25, 137, 250, 0.15);
}

/* 项目编号 */
.item-number {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background-color: #1989fa;
  color: white;
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(25, 137, 250, 0.3);
}

/* 项目内容 */
.item-content {
  flex: 1;
}

.item-content p {
  font-size: 16px;
  line-height: 1.6;
  color: #323233;
  margin: 0;
}

/* 新闻底部 */
.news-footer {
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.footer-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
}

.source-info {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #646566;
}

.footer-note {
  text-align: center;
}

.source-link {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #1989fa;
  text-decoration: none;
  padding: 8px 16px;
  background-color: #f0f8ff;
  border-radius: 20px;
  transition: all 0.3s ease;
  margin-bottom: 16px;
}

.source-link:hover {
  background-color: #e0f0ff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(25, 137, 250, 0.15);
}

.footer-note p {
  font-size: 14px;
  color: #969799;
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .content-area {
    padding: 16px;
  }
  
  .news-content {
    padding: 20px;
  }
  
  .news-title {
    font-size: 20px;
  }
  
  .news-item {
    padding: 14px;
    gap: 12px;
  }
  
  .item-content p {
    font-size: 15px;
  }
  
  .news-stats {
    flex-direction: column;
    gap: 8px;
  }
}

@media (max-width: 480px) {
  .page-header h1 {
    font-size: 16px;
  }
  
  .content-area {
    padding: 12px;
  }
  
  .news-content {
    padding: 16px;
    border-radius: 12px;
  }
  
  .news-title {
    font-size: 18px;
  }
  
  .news-item {
    padding: 12px;
    gap: 10px;
  }
  
  .item-content p {
    font-size: 14px;
  }
  
  .item-number {
    width: 24px;
    height: 24px;
    font-size: 12px;
  }
}

/* 滚动条样式 */
.content-area::-webkit-scrollbar {
  width: 6px;
}

.content-area::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.content-area::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.content-area::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 链接样式 */
.news-content a {
  color: #1989fa;
  text-decoration: none;
  transition: color 0.3s ease;
  position: relative;
}

.news-content a:hover {
  color: #0066cc;
  text-decoration: underline;
}

.news-content a::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 1px;
  background-color: #1989fa;
  transition: width 0.3s ease;
}

.news-content a:hover::after {
  width: 100%;
}
</style>