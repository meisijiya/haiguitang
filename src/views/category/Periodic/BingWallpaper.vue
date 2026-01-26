<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { request } from '../../../utils/axios'
import PageHeader from '../../../components/PageHeader.vue'

// 定义响应数据类型
interface BingWallpaperResponse {
  code: number
  message: string
  data: {
    title: string
    headline: string
    description: string
    main_text: string
    cover: string
    cover_4k: string
    copyright: string
    update_date: string
    update_date_at: number
  }
}

// 响应数据
const wallpaperData = ref<any>(null)
// 加载状态
const loading = ref(false)
// 错误信息
const error = ref<string>('')
// 内容加载完成状态（用于动画效果）
const isContentLoaded = ref(false)

// 格式化链接（去除多余的空格和反引号）
const formatLink = (link: string): string => {
  return link.trim().replace(/`/g, '')
}

// 获取必应每日壁纸数据
const fetchWallpaperData = async () => {
  try {
    loading.value = true
    error.value = ''
    
    // 发送请求
    const response = await request.get<BingWallpaperResponse>('/v2/bing',{encoding: 'json'},'https://60s.viki.moe')
    
    if (response.code === 200) {
      wallpaperData.value = response.data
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
  fetchWallpaperData()
}

// 初始化
onMounted(() => {
  fetchWallpaperData()
})
</script>

<template>
  <div class="bing-wallpaper-container">
    <!-- 页面头部 -->
    <PageHeader title="必应每日壁纸" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner">
          <div class="spinner"></div>
        </div>
        <p>正在加载每日壁纸...</p>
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
      <div v-else-if="!wallpaperData" class="empty-state">
        <div class="empty-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
        </div>
        <h3>暂无数据</h3>
        <p>当前没有可用的壁纸数据</p>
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
        class="wallpaper-content"
        :class="{ 'content-loaded': isContentLoaded }"
      >
        <!-- 头部信息 -->
        <div class="wallpaper-header">
          <h2 class="wallpaper-title">{{ wallpaperData.title }}</h2>
          <h3 class="wallpaper-headline">{{ wallpaperData.headline }}</h3>
          <div class="wallpaper-meta">
            <span class="wallpaper-copyright">{{ wallpaperData.copyright }}</span>
            <span class="wallpaper-update-date">{{ wallpaperData.update_date }}</span>
          </div>
        </div>
        
        <!-- 描述内容 -->
        <div class="wallpaper-description">
          <p>{{ wallpaperData.description }}</p>
          <p class="main-text">{{ wallpaperData.main_text }}</p>
        </div>
        
        <!-- 壁纸图片 -->
        <div class="wallpaper-image-container">
          <div class="image-wrapper">
            <img 
              :src="formatLink(wallpaperData.cover)" 
              :alt="wallpaperData.title"
              class="wallpaper-image"
              @load="() => console.log('图片加载完成')"
              @error="() => console.error('图片加载失败')"
            />
          </div>
          
          <!-- 4K 下载链接 -->
          <div class="download-section">
            <a 
              :href="formatLink(wallpaperData.cover_4k)" 
              target="_blank" 
              rel="noopener noreferrer"
              class="download-button"
              download
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
              下载 4K 壁纸
            </a>
            <p class="download-tip">点击下载超高清壁纸</p>
          </div>
        </div>
        
        <!-- 底部信息 -->
        <div class="wallpaper-footer">
          <div class="footer-content">
            <div class="footer-note">
              <p>🖼️ 每日更新的必应壁纸，带您领略世界各地的美景</p>
            </div>
            <button 
              type="button" 
              class="refresh-button"
              @click="reloadData"
            >
              刷新壁纸
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.bing-wallpaper-container {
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
  border-top: 4px solid #2196F3;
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
  background-color: #2196F3;
  color: white;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.retry-button:hover {
  background-color: #1976D2;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.3);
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
  border-color: #2196F3;
  color: #2196F3;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.15);
}

/* 壁纸内容 */
.wallpaper-content {
  background-color: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.6s ease;
}

.wallpaper-content.content-loaded {
  opacity: 1;
  transform: translateY(0);
}

/* 壁纸头部信息 */
.wallpaper-header {
  margin-bottom: 32px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.wallpaper-title {
  font-size: 24px;
  font-weight: 700;
  color: #323233;
  margin: 0 0 8px;
  line-height: 1.2;
}

.wallpaper-headline {
  font-size: 18px;
  font-weight: 500;
  color: #646566;
  margin: 0 0 16px;
  line-height: 1.4;
}

.wallpaper-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  align-items: center;
}

.wallpaper-copyright {
  font-size: 14px;
  color: #969799;
}

.wallpaper-update-date {
  font-size: 14px;
  color: #969799;
}

/* 描述内容 */
.wallpaper-description {
  margin-bottom: 32px;
  line-height: 1.6;
}

.wallpaper-description p {
  font-size: 16px;
  color: #323233;
  margin: 0 0 16px;
}

.wallpaper-description .main-text {
  font-size: 15px;
  color: #646566;
  font-style: italic;
}

/* 壁纸图片容器 */
.wallpaper-image-container {
  margin-bottom: 32px;
}

.image-wrapper {
  position: relative;
  overflow: hidden;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  margin-bottom: 20px;
}

.wallpaper-image {
  width: 100%;
  height: auto;
  display: block;
  transition: transform 0.3s ease;
}

.image-wrapper:hover .wallpaper-image {
  transform: scale(1.02);
}

/* 下载部分 */
.download-section {
  text-align: center;
}

.download-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  background-color: #2196F3;
  color: white;
  font-size: 16px;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.3s ease;
}

.download-button:hover {
  background-color: #1976D2;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.3);
}

.download-tip {
  font-size: 14px;
  color: #969799;
  margin: 8px 0 0;
}

.icon {
  flex-shrink: 0;
}

/* 底部信息 */
.wallpaper-footer {
  padding-top: 20px ;
  border-top: 1px solid #f0f0f0;
}

.footer-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
  padding: 25px;
}

.footer-note {
  text-align: center;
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
  
  .wallpaper-content {
    padding: 20px;
  }
  
  .wallpaper-title {
    font-size: 20px;
  }
  
  .wallpaper-headline {
    font-size: 16px;
  }
  
  .wallpaper-description p {
    font-size: 15px;
  }
  
  .wallpaper-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}

@media (max-width: 480px) {
  .content-area {
    padding: 12px;
  }
  
  .wallpaper-content {
    padding: 16px;
  }
  
  .wallpaper-title {
    font-size: 18px;
  }
  
  .wallpaper-headline {
    font-size: 15px;
  }
  
  .wallpaper-description p {
    font-size: 14px;
  }
}
</style>