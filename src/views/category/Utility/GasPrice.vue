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
   * 待查询地区
   */
  region?: string;
  [property: string]: any;
}


export interface Data {
  items: Item[];
  link: string;
  region: string;
  updated: string;
  updated_at: number;
  [property: string]: any;
}

export interface Item {
  name: string;
  price: number;
  price_desc: string;
  [property: string]: any;
}

// 加载状态
const loading = ref(true)
// 汽油价格数据
const gasData = ref<Data | null>(null)
// 错误信息
const error = ref<string>('')
// 内容加载完成状态（用于动画效果）
const isContentLoaded = ref(false)

// 地区输入
const regionInput = ref('')
// 常用地区列表
const commonRegions = [
   '北京', '上海', '广州', '深圳',
  '杭州', '成都', '武汉', '西安', '南京'
]

// 格式化链接（去除多余的空格和反引号）
const formatLink = (link: string): string => {
  return link.trim().replace(/`/g, '')
}

// 获取汽油价格数据
const fetchGasPrice = async () => {
  try {
    loading.value = true
    error.value = ''
    isContentLoaded.value = false
    
    // 构建请求参数
    const params = {
      region:'深圳',
      encoding: 'json'
    }
    
    if (regionInput.value.trim()) {
      params.region = regionInput.value.trim()
    }
    
    // 发送请求
    const response = await request.get<ApifoxModel>('/v2/fuel-price', {params},'https://60s.viki.moe')
    
    if (response.code === 200) {
      gasData.value = response.data
      // 延迟设置内容加载完成状态，以显示动画效果
      setTimeout(() => {
        isContentLoaded.value = true
      }, 100)
    } else {
      error.value = response.message || '获取数据失败'
      showToast({
        message: error.value,
        type: 'fail',
        duration: 1500
      })
    }
  } catch (err: any) {
    console.error('获取汽油价格失败:', err)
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

// 选择地区
const selectRegion = (region: string) => {
  regionInput.value = region
  fetchGasPrice()
}

// 页面加载时获取数据
onMounted(() => {
  fetchGasPrice()
})
</script>

<template>
  <div class="gas-price-container">
    <!-- 页面标题 -->
    <PageHeader title="汽油价格" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner">
          <div class="spinner"></div>
        </div>
        <p>正在加载汽油价格...</p>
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
          @click="fetchGasPrice"
        >
          重新加载
        </button>
      </div>
      
      <!-- 空数据状态 -->
      <div v-else-if="!gasData" class="empty-state">
        <div class="empty-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
        </div>
        <h3>暂无数据</h3>
        <p>当前没有可用的汽油价格数据</p>
        <button 
          type="button" 
          class="refresh-button"
          @click="fetchGasPrice"
        >
          刷新数据
        </button>
      </div>
      
      <!-- 数据展示 -->
      <div 
        v-else 
        class="gas-content"
        :class="{ 'content-loaded': isContentLoaded }"
      >
        <!-- 头部信息 -->
        <div class="gas-header">
          <h2 class="gas-title">汽油价格查询</h2>
          <p class="gas-region">地区：{{ gasData.region || '全国' }}</p>
          <p class="gas-updated">更新时间：{{ gasData.updated }}</p>
        </div>
        
        <!-- 地区选择 -->
        <div class="region-selector">
          <h3 class="selector-title">选择地区</h3>
          <div class="region-input-container">
            <input 
              v-model="regionInput" 
              type="text" 
              placeholder="输入地区名称，如：北京"
              class="region-input"
            />
            <button 
              type="button" 
              class="search-button"
              @click="fetchGasPrice"
            >
              查询
            </button>
          </div>
          <div class="common-regions">
            <button 
              v-for="region in commonRegions" 
              :key="region"
              type="button"
              class="region-tag"
              @click="selectRegion(region)"
            >
              {{ region }}
            </button>
          </div>
        </div>
        
        <!-- 价格列表 -->
        <div class="price-list-container">
          <h3 class="list-title">油品价格</h3>
          <div class="price-list">
            <div 
              v-for="(item, index) in gasData.items" 
              :key="index"
              class="price-card"
              :style="{ animationDelay: `${index * 0.05}s` }"
            >
              <div class="card-header">
                <h4 class="oil-name">{{ item.name }}</h4>
                <span class="price-tag">{{ item.price_desc }}</span>
              </div>
              <div class="card-body">
                <p class="price-value">¥{{ item.price.toFixed(2) }}</p>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 原文链接 -->
        <div class="source-link">
          <a 
            v-if="gasData.link"
            :href="formatLink(gasData.link)" 
            target="_blank" 
            rel="noopener noreferrer"
            class="link-button"
          >
            查看原文
          </a>
        </div>
        
        <!-- 底部信息 -->
        <div class="gas-footer">
          <p class="footer-note">⛽ 汽油价格仅供参考，实际价格以当地加油站为准</p>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.gas-price-container {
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
  border-top: 4px solid #8B4513;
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
  background-color: #8B4513;
  color: white;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.retry-button:hover {
  background-color: #A0522D;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(139, 69, 19, 0.3);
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
  border-color: #8B4513;
  color: #8B4513;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(139, 69, 19, 0.15);
}

/* 汽油价格内容 */
.gas-content {
  background-color: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.6s ease;
}

.gas-content.content-loaded {
  opacity: 1;
  transform: translateY(0);
}

/* 头部信息 */
.gas-header {
  text-align: center;
  margin-bottom: 32px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.gas-title {
  font-size: 32px;
  font-weight: 700;
  color: #323233;
  margin: 0 0 8px;
}

.gas-region {
  font-size: 16px;
  color: #646566;
  margin: 0 0 4px;
}

.gas-updated {
  font-size: 16px;
  color: #646566;
  margin: 0;
}

/* 地区选择 */
.region-selector {
  margin-bottom: 32px;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 12px;
  border: 1px solid #f0f0f0;
}

.selector-title {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
  margin: 0 0 16px;
}

.region-input-container {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.region-input {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.region-input:focus {
  outline: none;
  border-color: #8B4513;
  box-shadow: 0 0 0 2px rgba(139, 69, 19, 0.1);
}

.search-button {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  background-color: #8B4513;
  color: white;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.search-button:hover {
  background-color: #A0522D;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(139, 69, 19, 0.3);
}

.common-regions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.region-tag {
  padding: 8px 16px;
  border: 1px solid #f0f0f0;
  border-radius: 16px;
  background-color: white;
  color: #646566;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.region-tag:hover {
  border-color: #8B4513;
  color: #8B4513;
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(139, 69, 19, 0.15);
}

/* 价格列表 */
.price-list-container {
  margin-bottom: 32px;
}

.list-title {
  font-size: 20px;
  font-weight: 600;
  color: #323233;
  margin: 0 0 16px;
}

.price-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.price-card {
  padding: 20px;
  border-radius: 12px;
  background-color: #f9f9f9;
  border: 1px solid #f0f0f0;
  transition: all 0.3s ease;
  opacity: 0;
  transform: translateY(20px);
  animation: slideUp 0.5s ease forwards;
  text-align: center;
}

@keyframes slideUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.price-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  background-color: #f5f5f5;
}

.card-header {
  margin-bottom: 16px;
}

.oil-name {
  font-size: 16px;
  font-weight: 600;
  color: #323233;
  margin: 0 0 8px;
}

.price-tag {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  background-color: #8B4513;
  color: white;
  font-size: 12px;
  font-weight: 500;
}

.card-body {
  margin-top: 16px;
}

.price-value {
  font-size: 28px;
  font-weight: 700;
  color: #8B4513;
  margin: 0;
}

/* 原文链接 */
.source-link {
  margin-bottom: 32px;
  text-align: center;
}

.link-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border: 1px solid #8B4513;
  border-radius: 8px;
  background-color: white;
  color: #8B4513;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  transition: all 0.3s ease;
}

.link-button:hover {
  background-color: #8B4513;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(139, 69, 19, 0.3);
}

.link-button::after {
  content: '→';
  font-size: 12px;
  transition: transform 0.3s ease;
}

.link-button:hover::after {
  transform: translateX(4px);
}

/* 底部信息 */
.gas-footer {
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
  
  .gas-content {
    padding: 20px;
  }
  
  .gas-title {
    font-size: 28px;
  }
  
  .region-input-container {
    flex-direction: column;
  }
  
  .search-button {
    align-self: stretch;
  }
  
  .price-list {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
  
  .price-value {
    font-size: 24px;
  }
}

@media (max-width: 480px) {
  .content-area {
    padding: 12px;
  }
  
  .gas-content {
    padding: 16px;
  }
  
  .gas-title {
    font-size: 24px;
  }
  
  .region-selector {
    padding: 16px;
  }
  
  .price-card {
    padding: 16px;
  }
  
  .price-value {
    font-size: 20px;
  }
}
</style>