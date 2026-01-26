<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { request } from '../../../utils/axios'
import PageHeader from '../../../components/PageHeader.vue'

// 定义响应数据类型
interface HistoryTodayResponse {
  code: number
  message: string
  data: {
    date: string
    month: number
    day: number
    items: Array<{
      title: string
      year: string
      description: string
      event_type: string
      link: string
    }>
  }
}

// 响应数据
const historyData = ref<any>(null)
// 加载状态
const loading = ref(false)
// 错误信息
const error = ref<string>('')
// 内容加载完成状态（用于动画效果）
const isContentLoaded = ref(false)

// 请求参数
const requestParams = ref({
  encoding: 'json'
})

// 事件类型映射
const eventTypeMap = {
  birth: { label: '出生', color: '#4CAF50', icon: '👶' },
  death: { label: '逝世', color: '#F44336', icon: '⚰️' },
  event: { label: '事件', color: '#2196F3', icon: '📅' }
}

// 格式化链接（去除多余的空格和反引号）
const formatLink = (link: string): string => {
  return link.trim().replace(/`/g, '')
}

// 获取事件类型信息
const getEventTypeInfo = (type: string) => {
  return eventTypeMap[type as keyof typeof eventTypeMap] || { label: '事件', color: '#9E9E9E', icon: '📅' }
}

// 获取历史数据
const fetchHistoryData = async () => {
  try {
    loading.value = true
    error.value = ''
    
    // 发送请求
    const response = await request.get<HistoryTodayResponse>('/v2/today-in-history', {params: requestParams.value},'https://60s.viki.moe')
    
    if (response.code === 200) {
      historyData.value = response.data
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

// 重新加载数据
const reloadData = () => {
  isContentLoaded.value = false
  fetchHistoryData()
}

// 初始化
onMounted(() => {
  fetchHistoryData()
})
</script>

<template>
  <div class="history-today-container">
    <!-- 页面头部 -->
    <PageHeader title="历史上的今天" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner">
          <div class="spinner"></div>
        </div>
        <p>正在加载历史数据...</p>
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
          @click="reloadData"
        >
          重新加载
        </button>
      </div>
      
      <!-- 空数据状态 -->
      <div v-else-if="!historyData" class="empty-state">
        <div class="empty-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
        </div>
        <h3>暂无数据</h3>
        <p>当前没有可用的历史数据</p>
        <button 
          type="button" 
          class="refresh-button"
          @click="reloadData"
        >
          刷新数据
        </button>
      </div>
      
      <!-- 数据展示 -->
      <div 
        v-else 
        class="history-content"
        :class="{ 'content-loaded': isContentLoaded }"
      >
        <!-- 头部信息 -->
        <div class="history-header">
          <h2 class="history-date">
            {{ historyData.month }}月{{ historyData.day }}日
          </h2>
          <p class="history-description">历史上的今天发生的重要事件</p>
        </div>
        
        <!-- 事件列表 -->
        <div class="history-list-container">
          <div class="history-list">
            <div 
              v-for="(item, index) in historyData.items" 
              :key="index"
              class="history-item"
              :style="{ animationDelay: `${Number(index) * 0.05}s` }"
            >
              <!-- 事件类型标签 -->
              <div 
                class="event-type-tag"
                :style="{ backgroundColor: getEventTypeInfo(item.event_type).color }"
              >
                <span class="event-icon">{{ getEventTypeInfo(item.event_type).icon }}</span>
                <span class="event-type">{{ getEventTypeInfo(item.event_type).label }}</span>
              </div>
              
              <!-- 事件内容 -->
              <div class="event-content">
                <div class="event-header">
                  <h3 class="event-title">{{ item.title }}</h3>
                  <span class="event-year">{{ item.year }}年</span>
                </div>
                <p class="event-description">{{ item.description }}</p>
                <div class="event-footer">
                  <a 
                    v-if="item.link"
                    :href="formatLink(item.link)" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    class="event-link"
                  >
                    查看详情
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 底部信息 -->
        <div class="history-footer">
          <p class="footer-note">📜 历史是一面镜子，了解过去，照亮未来</p>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.history-today-container {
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
  border-top: 4px solid #F44336;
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
  background-color: #F44336;
  color: white;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.retry-button:hover {
  background-color: #D32F2F;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(244, 67, 54, 0.3);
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
  border-color: #F44336;
  color: #F44336;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(244, 67, 54, 0.15);
}

/* 历史内容 */
.history-content {
  background-color: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.6s ease;
}

.history-content.content-loaded {
  opacity: 1;
  transform: translateY(0);
}

/* 历史头部信息 */
.history-header {
  text-align: center;
  margin-bottom: 32px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.history-date {
  font-size: 32px;
  font-weight: 700;
  color: #323233;
  margin: 0 0 8px;
}

.history-description {
  font-size: 16px;
  color: #646566;
  margin: 0;
}

/* 事件列表 */
.history-list-container {
  margin-bottom: 32px;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.history-item {
  display: flex;
  gap: 16px;
  padding: 20px;
  border-radius: 12px;
  background-color: #f9f9f9;
  border: 1px solid #f0f0f0;
  transition: all 0.3s ease;
  opacity: 0;
  transform: translateX(-20px);
  animation: slideIn 0.5s ease forwards;
}

@keyframes slideIn {
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.history-item:hover {
  transform: translateX(8px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  background-color: #f5f5f5;
}

/* 事件类型标签 */
.event-type-tag {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px;
  border-radius: 8px;
  min-width: 80px;
  color: white;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.event-icon {
  font-size: 24px;
}

.event-type {
  font-size: 14px;
  font-weight: 600;
}

/* 事件内容 */
.event-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.event-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 12px;
}

.event-title {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
  margin: 0;
  flex: 1;
  min-width: 0;
}

.event-year {
  font-size: 16px;
  font-weight: 600;
  color: #F44336;
  background-color: #FFEBEE;
  padding: 4px 12px;
  border-radius: 16px;
  flex-shrink: 0;
}

.event-description {
  font-size: 14px;
  line-height: 1.6;
  color: #646566;
  margin: 0;
  flex: 1;
}

.event-footer {
  margin-top: 8px;
}

.event-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #2196F3;
  text-decoration: none;
  padding: 6px 12px;
  border-radius: 16px;
  background-color: #E3F2FD;
  transition: all 0.3s ease;
}

.event-link:hover {
  background-color: #BBDEFB;
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(33, 150, 243, 0.3);
}

.event-link::after {
  content: '→';
  font-size: 12px;
  transition: transform 0.3s ease;
}

.event-link:hover::after {
  transform: translateX(4px);
}

/* 底部信息 */
.history-footer {
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
  text-align: center;
}

.footer-note {
  font-size: 14px;
  color: #969799;
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .content-area {
    padding: 16px;
  }
  
  .history-content {
    padding: 20px;
  }
  
  .history-date {
    font-size: 28px;
  }
  
  .history-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .event-type-tag {
    flex-direction: row;
    min-width: auto;
    padding: 8px 16px;
  }
  
  .event-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .event-year {
    align-self: flex-start;
  }
}

@media (max-width: 480px) {
  .content-area {
    padding: 12px;
  }
  
  .history-content {
    padding: 16px;
  }
  
  .history-date {
    font-size: 24px;
  }
  
  .event-title {
    font-size: 16px;
  }
  
  .event-description {
    font-size: 13px;
  }
}
</style>