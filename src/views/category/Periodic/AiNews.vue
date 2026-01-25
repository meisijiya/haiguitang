<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { request } from '../../../utils/axios'
import PageHeader from '../../../components/PageHeader.vue'

// 定义请求参数类型
export interface ApifoxModel {
  /**
   * 新闻日期，可空，默认当天，格式： 2025-11-11
   */
  date?: string;
  /**
   * 是否获取所有日期，默认为空，如果需要一次性拉取所有数据，可以设置为 1
   */
  all?: string;
  
  /**
   * 编码方式，支持 text/json/markdown
   */
  encoding?: string;
  [property: string]: any;
}

// 定义响应数据类型
interface NewsResponse {
  code: number
  message: string
  data: {
    date: string
    news: Array<{
      title: string
      detail: string
      link: string
      source: string
      date: string
    }>
  }
}

// 响应数据
const newsData = ref<any>(null)
// 加载状态
const loading = ref(false)
// 错误信息
const error = ref<string>('')
// 内容加载完成状态（用于动画效果）
const isContentLoaded = ref(false)

// 请求参数
const requestParams = ref<ApifoxModel>({
  date: '',
  all: '',
  encoding: 'json'
})

// 是否显示日期选择模式框
const showDateModeDialog = ref(true)
// 是否显示日期选择器
const showDatePicker = ref(false)

// 日期选择模式：'all' 表示获取所有日期，'specific' 表示选定日期
const dateMode = ref<'all' | 'specific'>('specific')

// 选择的日期
const selectedDate = ref('')

// 格式化链接（去除多余的空格）
const formatLink = (link: string): string => {
  return link.trim().replace(/`/g, '')
}

// 切换日期模式
const toggleDateMode = (mode: 'all' | 'specific') => {
  dateMode.value = mode
  if (mode === 'all') {
    showDatePicker.value = false
    selectedDate.value = ''
  } else {
    showDatePicker.value = true
  }
}

// 确认日期选择
const confirmDateSelection = () => {
  // 构建请求参数
  if (dateMode.value === 'all') {
    requestParams.value.all = '1'
    requestParams.value.date = ''
  } else {
    requestParams.value.all = ''
    requestParams.value.date = selectedDate.value
  }
  
  // 隐藏日期模式选择框和日期选择框
  showDateModeDialog.value = false
  showDatePicker.value = false
  
  // 发送请求获取数据
  fetchNewsData()
}

// 重置到请求前的状态
const resetToInitialState = () => {
  // 重置数据
  newsData.value = null
  error.value = ''
  isContentLoaded.value = false
  
  // 重置请求参数
  requestParams.value = {
    date: '',
    all: '',
    encoding: 'json'
  }
  
  // 重置日期选择状态
  dateMode.value = 'specific'
  selectedDate.value = ''
  
  // 重新显示日期选择模式框
  showDateModeDialog.value = true
}

// 获取新闻数据
const fetchNewsData = async () => {
  try {
    loading.value = true
    error.value = ''
    
    // 构建请求参数
    const params: any = {
      encoding: requestParams.value.encoding
    }
    
    // 添加all参数（如果有）
    if (requestParams.value.all) {
      params.all = requestParams.value.all
    }
    
    // 添加date参数（如果有）
    if (requestParams.value.date) {
      params.date = requestParams.value.date
    }
    
    // 发送请求
    const response = await request.get<NewsResponse>('/v2/ai-news',{
      params
    },'https://60s.viki.moe')
    
    if (response.code === 200) {
      newsData.value = response.data
      // 延迟设置内容加载完成状态，以显示动画效果
      setTimeout(() => {
        isContentLoaded.value = true
      }, 100)
    } else {
      error.value = response.message || '获取数据失败'
    }
  } catch (err: any) {
    error.value = err.message || '网络错误，请稍后重试'
  } finally {
    loading.value = false
  }
}

// 初始化
onMounted(() => {
  // 页面加载时不立即请求数据，等待用户选择日期模式
})
</script>

<template>
  <div class="ai-news-container">
    <!-- 页面头部 -->
    <PageHeader title="AI 资讯快报" />
    
    <!-- 日期选择模式框 -->
    <div v-if="showDateModeDialog" class="date-mode-dialog">
      <div class="dialog-content">
        <h3>选择查询模式</h3>
        
        <!-- 模式选择 -->
        <div class="mode-selector">
          <div 
            class="mode-option" 
            :class="{ active: dateMode === 'all' }"
            @click="toggleDateMode('all')"
          >
            <div class="mode-radio"></div>
            <span>获取所有日期的资讯</span>
          </div>
          
          <div 
            class="mode-option" 
            :class="{ active: dateMode === 'specific' }"
            @click="toggleDateMode('specific')"
          >
            <div class="mode-radio"></div>
            <span>按指定日期查询</span>
          </div>
        </div>
        
        <!-- 日期选择器（仅在选择指定日期模式时显示） -->
        <div v-if="dateMode === 'specific'" class="date-picker-section">
          <input 
            type="date" 
            v-model="selectedDate" 
            class="date-input"
            placeholder="请选择日期"
          />
        </div>
        
        <!-- 确认按钮 -->
        <button 
          class="confirm-button"
          @click="confirmDateSelection"
        >
          确认查询
        </button>
      </div>
    </div>
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner">
          <div class="spinner"></div>
        </div>
        <p>正在加载AI资讯...</p>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="error-state">
        <div class="error-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#ff4d4f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
        </div>
        <h3>加载失败</h3>
        <p>{{ error }}</p>
        <button 
          type="button" 
          class="retry-button"
          @click="fetchNewsData"
        >
          重新加载
        </button>
      </div>
      
      <!-- 空数据状态 -->
      <div v-else-if="!newsData" class="empty-state">
        <div class="empty-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
        </div>
        <h3>暂无数据</h3>
        <p>当前没有可用的AI资讯数据</p>
        <button 
          type="button" 
          class="refresh-button"
          @click="fetchNewsData"
        >
          刷新数据
        </button>
      </div>
      
      <!-- 数据展示 -->
      <div 
        v-else 
        class="news-content"
        :class="{ 'content-loaded': isContentLoaded }"
      >
        <!-- 头部信息 -->
        <div class="news-header">
          <div class="news-date">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            <span>{{ newsData.date === 'all' ? '所有日期' : newsData.date }}</span>
          </div>
          <div class="news-stats">
            <span class="stat-item">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              <span>{{ newsData.news.length }} 条资讯</span>
            </span>
          </div>
        </div>
        
        <!-- 内容列表 -->
        <div class="news-list-container">
          <ul class="news-list">
            <li 
              v-for="(item, index) in newsData.news" 
              :key="index"
              class="news-item"
              :style="{ animationDelay: `${Number(index) * 0.1}s` }"
            >
              <!-- 项目编号 -->
              <div class="item-number">{{ Number(index)  + 1 }}</div>
              
              <!-- 项目内容 -->
              <div class="item-content">
                <h3 class="item-title">{{ item.title }}</h3>
                <p class="item-detail">{{ item.detail }}</p>
                <div class="item-meta">
                  <span class="item-source">{{ item.source }}</span>
                  <span class="item-date">{{ item.date }}</span>
                  <a 
                    :href="formatLink(item.link)" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    class="item-link"
                  >
                    查看原文
                  </a>
                </div>
              </div>
            </li>
          </ul>
        </div>
        
        <!-- 底部信息 -->
        <div class="news-footer">
          <div class="footer-content">
            <div class="footer-note">
              <p>🤖 AI 新闻资讯，让你快速了解 AI 领域的最新动态</p>
            </div>
            <button 
              type="button" 
              class="reset-button"
              @click="resetToInitialState"
            >
              重置查询
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.ai-news-container {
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

/* 日期选择模式框 */
.date-mode-dialog {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog-content {
  background-color: white;
  border-radius: 16px;
  padding: 32px;
  width: 90%;
  max-width: 400px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}

.dialog-content h3 {
  font-size: 20px;
  font-weight: 600;
  color: #323233;
  margin: 0 0 24px;
  text-align: center;
}

/* 模式选择器 */
.mode-selector {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

.mode-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: 12px;
  border: 2px solid #f0f0f0;
  cursor: pointer;
  transition: all 0.3s ease;
}

.mode-option:hover {
  border-color: #e0e0e0;
  background-color: #f9f9f9;
}

.mode-option.active {
  border-color: #9C27B0;
  background-color: #f3e5f5;
}

.mode-radio {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid #d9d9d9;
  position: relative;
  flex-shrink: 0;
}

.mode-option.active .mode-radio {
  border-color: #9C27B0;
}

.mode-option.active .mode-radio::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: #9C27B0;
}

.mode-option span {
  font-size: 16px;
  color: #323233;
}

/* 日期选择器部分 */
.date-picker-section {
  margin-bottom: 24px;
}

.date-input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  font-size: 16px;
  color: #323233;
  background-color: #f9f9f9;
  transition: all 0.3s ease;
}

.date-input:focus {
  outline: none;
  border-color: #9C27B0;
  box-shadow: 0 0 0 2px rgba(156, 39, 176, 0.1);
}

/* 确认按钮 */
.confirm-button {
  width: 100%;
  padding: 14px;
  border: none;
  border-radius: 8px;
  background-color: #9C27B0;
  color: white;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.confirm-button:hover {
  background-color: #7B1FA2;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(156, 39, 176, 0.3);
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
  border-top: 4px solid #9C27B0;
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
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  background-color: #9C27B0;
  color: white;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.retry-button:hover {
  background-color: #7B1FA2;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(156, 39, 176, 0.3);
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
  padding: 10px 20px;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  background-color: white;
  color: #323233;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.refresh-button:hover {
  border-color: #9C27B0;
  color: #9C27B0;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(156, 39, 176, 0.15);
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

.icon {
  flex-shrink: 0;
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
  border-left: 4px solid #9C27B0;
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
  background-color: #f3e5f5;
  transform: translateX(8px);
  box-shadow: 0 4px 12px rgba(156, 39, 176, 0.15);
}

/* 项目编号 */
.item-number {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background-color: #9C27B0;
  color: white;
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(156, 39, 176, 0.3);
}

/* 项目内容 */
.item-content {
  flex: 1;
}

.item-title {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
  margin: 0 0 8px;
  line-height: 1.4;
}

.item-detail {
  font-size: 16px;
  line-height: 1.6;
  color: #646566;
  margin: 0 0 12px;
}

.item-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  font-size: 14px;
}

.item-source {
  color: #9C27B0;
  font-weight: 500;
}

.item-date {
  color: #969799;
}

.item-link {
  color: #9C27B0;
  text-decoration: none;
  padding: 4px 12px;
  border-radius: 12px;
  background-color: #f3e5f5;
  transition: all 0.3s ease;
}

.item-link:hover {
  background-color: #e1bee7;
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(156, 39, 176, 0.2);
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
  padding: 20px;
  align-items: center;
}

.footer-note {
  text-align: center;
}

.footer-note p {
  font-size: 14px;
  color: #969799;
  margin: 0;
}

.reset-button {
  margin-top: 8px;
  min-width: 120px;
  padding: 10px 20px;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  background-color: white;
  color: #323233;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.reset-button:hover {
  border-color: #9C27B0;
  color: #9C27B0;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(156, 39, 176, 0.15);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .content-area {
    padding: 16px;
  }
  
  .news-content {
    padding: 20px;
  }
  
  .item-title {
    font-size: 16px;
  }
  
  .item-detail {
    font-size: 15px;
  }
  
  .news-item {
    padding: 14px;
    gap: 12px;
  }
  
  .item-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .dialog-content {
    padding: 24px;
  }
}

@media (max-width: 480px) {
  .content-area {
    padding: 12px;
  }
  
  .news-content {
    padding: 16px;
  }
  
  .item-title {
    font-size: 15px;
  }
  
  .item-detail {
    font-size: 14px;
  }
  
  .dialog-content {
    padding: 20px;
  }
  
  .dialog-content h3 {
    font-size: 18px;
  }
}
</style>