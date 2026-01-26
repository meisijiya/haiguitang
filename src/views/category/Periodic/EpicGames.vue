<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { request } from '../../../utils/axios'
import PageHeader from '../../../components/PageHeader.vue'

// 定义响应数据类型
export interface ApifoxModel {
  code: number;
  data: Datum[];
  message: string;
  [property: string]: any;
}

export interface Datum {
  /**
   * 游戏封面图
   */
  cover: string;
  /**
   * 游戏描述
   */
  description: string;
  /**
   * 免费结束时间字符串
   */
  free_end: string;
  /**
   * 免费结束时间戳（13 位）
   */
  free_end_at: number;
  /**
   * 免费开始时间字符串
   */
  free_start: string;
  /**
   * 免费开始时间戳（13 位）
   */
  free_start_at: number;
  /**
   * ID
   */
  id: string;
  /**
   * 当前是否免费
   */
  is_free_now: boolean;
  /**
   * 游戏详情页
   */
  link: string;
  /**
   * 原价（数字，单位为人民币元）
   */
  original_price: number;
  /**
   * 已格式化原价描述（带单位）
   */
  original_price_desc: string;
  /**
   * 发行厂商/销售商
   */
  seller: string;
  /**
   * 游戏名称
   */
  title: string;
  [property: string]: any;
}

// 响应数据
const gamesData = ref<Datum[]>([])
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

// 格式化链接（去除多余的空格和反引号）
const formatLink = (link: string): string => {
  return link.trim().replace(/`/g, '')
}

// 获取游戏数据
const fetchGamesData = async () => {
  try {
    loading.value = true
    error.value = ''
    
    // 发送请求
    const response = await request.get<ApifoxModel>('/v2/epic', {params: requestParams.value},'https://60s.viki.moe')
    
    if (response.code === 200) {
      gamesData.value = response.data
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
  fetchGamesData()
}

// 初始化
onMounted(() => {
  fetchGamesData()
})
</script>

<template>
  <div class="epic-games-container">
    <!-- 页面头部 -->
    <PageHeader title="Epic Games 游戏" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner">
          <div class="spinner"></div>
        </div>
        <p>正在加载游戏数据...</p>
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
      <div v-else-if="gamesData.length === 0" class="empty-state">
        <div class="empty-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
        </div>
        <h3>暂无数据</h3>
        <p>当前没有可用的游戏数据</p>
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
        class="games-content"
        :class="{ 'content-loaded': isContentLoaded }"
      >
        <!-- 头部信息 -->
        <div class="games-header">
          <h2 class="games-title">Epic Games 免费游戏</h2>
          <p class="games-description">最新的 Epic Games 商店免费游戏信息</p>
        </div>
        
        <!-- 游戏列表 -->
        <div class="games-list-container">
          <div class="games-list">
            <div 
              v-for="(game, index) in gamesData" 
              :key="game.id"
              class="game-card"
              :style="{ animationDelay: `${index * 0.05}s` }"
            >
              <!-- 游戏封面 -->
              <div class="game-cover-container">
                <img 
                  :src="game.cover" 
                  :alt="game.title"
                  class="game-cover"
                  @error="(e: Event) => {
                    const target = e.target as HTMLImageElement
                    target.src = 'https://via.placeholder.com/400x225?text=No+Image'
                  }"
                />
                <!-- 免费标签 -->
                <div 
                  v-if="game.is_free_now"
                  class="free-badge"
                >
                  免费中
                </div>
              </div>
              
              <!-- 游戏信息 -->
              <div class="game-info">
                <div class="game-header">
                  <h3 class="game-title">{{ game.title }}</h3>
                  <div class="game-price">
                    <span 
                      class="price-tag"
                      :class="{ 'free-tag': game.is_free_now }"
                    >
                      {{ game.is_free_now ? '免费' : game.original_price_desc }}
                    </span>
                  </div>
                </div>
                
                <!-- 发行厂商 -->
                <div class="game-seller">
                  <span class="seller-label">发行厂商：</span>
                  <span class="seller-name">{{ game.seller }}</span>
                </div>
                
                <!-- 游戏描述 -->
                <p class="game-description">{{ game.description }}</p>
                
                <!-- 免费时间信息 -->
                <div class="game-free-time">
                  <div class="time-item">
                    <span class="time-label">免费开始：</span>
                    <span class="time-value">{{ game.free_start }}</span>
                  </div>
                  <div class="time-item">
                    <span class="time-label">免费结束：</span>
                    <span class="time-value">{{ game.free_end }}</span>
                  </div>
                </div>
                
                <!-- 底部操作 -->
                <div class="game-footer">
                  <a 
                    v-if="game.link"
                    :href="formatLink(game.link)" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    class="game-link"
                  >
                    查看详情
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 底部信息 -->
        <div class="games-footer">
          <p class="footer-note">🎮 Epic Games 商店每周都会提供免费游戏，记得及时领取！</p>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.epic-games-container {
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
  border-top: 4px solid #3498db;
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
  background-color: #3498db;
  color: white;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.retry-button:hover {
  background-color: #2980b9;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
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
  border-color: #3498db;
  color: #3498db;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.15);
}

/* 游戏内容 */
.games-content {
  background-color: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.6s ease;
}

.games-content.content-loaded {
  opacity: 1;
  transform: translateY(0);
}

/* 游戏头部信息 */
.games-header {
  text-align: center;
  margin-bottom: 32px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.games-title {
  font-size: 32px;
  font-weight: 700;
  color: #323233;
  margin: 0 0 8px;
}

.games-description {
  font-size: 16px;
  color: #646566;
  margin: 0;
}

/* 游戏列表 */
.games-list-container {
  margin-bottom: 32px;
}

.games-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.game-card {
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  background-color: #f9f9f9;
  border: 1px solid #f0f0f0;
  overflow: hidden;
  transition: all 0.3s ease;
  opacity: 0;
  transform: translateY(20px);
  animation: slideUp 0.5s ease forwards;
}

@keyframes slideUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.game-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  background-color: #f5f5f5;
}

/* 游戏封面 */
.game-cover-container {
  position: relative;
  width: 100%;
  height: 225px;
  overflow: hidden;
}

.game-cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.game-card:hover .game-cover {
  transform: scale(1.05);
}

/* 免费标签 */
.free-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background-color: #e74c3c;
  color: white;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 600;
  z-index: 1;
}

/* 游戏信息 */
.game-info {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 12px;
}

.game-title {
  font-size: 20px;
  font-weight: 600;
  color: #323233;
  margin: 0;
  flex: 1;
  min-width: 0;
}

.game-price {
  flex-shrink: 0;
}

.price-tag {
  display: inline-block;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 600;
  background-color: #f0f0f0;
  color: #323233;
}

.free-tag {
  background-color: #e74c3c;
  color: white;
}

/* 发行厂商 */
.game-seller {
  display: flex;
  gap: 8px;
  font-size: 14px;
}

.seller-label {
  color: #969799;
  font-weight: 500;
}

.seller-name {
  color: #646566;
}

/* 游戏描述 */
.game-description {
  font-size: 14px;
  line-height: 1.6;
  color: #646566;
  margin: 0;
  flex: 1;
}

/* 免费时间信息 */
.game-free-time {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
  color: #969799;
  background-color: #f0f0f0;
  padding: 12px;
  border-radius: 8px;
}

.time-item {
  display: flex;
  gap: 8px;
}

.time-label {
  font-weight: 500;
  min-width: 80px;
}

.time-value {
  color: #646566;
}

/* 游戏底部 */
.game-footer {
  margin-top: 8px;
  align-self: flex-start;
}

.game-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  border-radius: 8px;
  background-color: #3498db;
  color: white;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  transition: all 0.3s ease;
}

.game-link:hover {
  background-color: #2980b9;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
}

.game-link::after {
  content: '→';
  font-size: 12px;
  transition: transform 0.3s ease;
}

.game-link:hover::after {
  transform: translateX(4px);
}

/* 底部信息 */
.games-footer {
  padding-top: 20px;
  padding-bottom: 25px;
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
  
  .games-content {
    padding: 20px;
  }
  
  .games-title {
    font-size: 28px;
  }
  
  .game-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .game-cover-container {
    height: 180px;
  }
  
  .game-info {
    padding: 16px;
  }
  
  .game-title {
    font-size: 18px;
  }
  
  .game-description {
    font-size: 13px;
  }
}

@media (max-width: 480px) {
  .content-area {
    padding: 12px;
  }
  
  .games-content {
    padding: 16px;
  }
  
  .games-title {
    font-size: 24px;
  }
  
  .game-cover-container {
    height: 150px;
  }
  
  .game-info {
    padding: 12px;
  }
  
  .game-title {
    font-size: 16px;
  }
}
</style>