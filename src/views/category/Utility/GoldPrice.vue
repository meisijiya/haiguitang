<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { request } from '../../../utils/axios'
import PageHeader from '../../../components/PageHeader.vue'

// 定义响应数据类型
export interface ApifoxModel {
  code: number;
  data: Data;
  message: string;
  [property: string]: any;
}

export interface Data {
  banks: Bank[];
  date: string;
  metals: Metal[];
  recycle: Recycle[];
  stores: Store[];
  [property: string]: any;
}

export interface Bank {
  bank: string;
  formatted: string;
  price: string;
  product: string;
  time: string;
  unit: string;
  updated: string;
  updated_at: number;
  [property: string]: any;
}

export interface Metal {
  high_price: string;
  low_price: string;
  name: string;
  sell_price: string;
  today_price: string;
  unit: string;
  updated: string;
  updated_at: number;
  [property: string]: any;
}

export interface Recycle {
  formatted: string;
  price: string;
  purity: string;
  type: string;
  unit: string;
  updated: string;
  updated_at: number;
  [property: string]: any;
}

export interface Store {
  brand: string;
  formatted: string;
  price: string;
  product: string;
  unit: string;
  updated: string;
  updated_at: number;
  [property: string]: any;
}

// 响应数据
const goldData = ref<Data | null>(null)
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

// 当前活跃的标签
const activeTab = ref('banks')

// 获取黄金价格数据
const fetchGoldPriceData = async () => {
  try {
    loading.value = true
    error.value = ''
    
    // 发送请求
    const response = await request.get<ApifoxModel>('/v2/gold-price', {params: requestParams.value},'https://60s.viki.moe')
    
    if (response.code === 200) {
      goldData.value = response.data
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
  fetchGoldPriceData()
}

// 初始化
onMounted(() => {
  fetchGoldPriceData()
})
</script>

<template>
  <div class="gold-price-container">
    <!-- 页面头部 -->
    <PageHeader title="黄金价格" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner">
          <div class="spinner"></div>
        </div>
        <p>正在加载黄金价格数据...</p>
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
      <div v-else-if="!goldData" class="empty-state">
        <div class="empty-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
        </div>
        <h3>暂无数据</h3>
        <p>当前没有可用的黄金价格数据</p>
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
        class="gold-content"
        :class="{ 'content-loaded': isContentLoaded }"
      >
        <!-- 头部信息 -->
        <div class="gold-header">
          <h2 class="gold-title">黄金价格查询</h2>
          <p class="gold-date">更新时间：{{ goldData.date }}</p>
        </div>
        
        <!-- 标签切换 -->
        <div class="tab-container">
          <div class="tab-list">
            <button 
              class="tab-button" 
              :class="{ 'active': activeTab === 'banks' }"
              @click="activeTab = 'banks'"
            >
              银行金价
            </button>
            <button 
              class="tab-button" 
              :class="{ 'active': activeTab === 'metals' }"
              @click="activeTab = 'metals'"
            >
              金属价格
            </button>
            <button 
              class="tab-button" 
              :class="{ 'active': activeTab === 'recycle' }"
              @click="activeTab = 'recycle'"
            >
              回收价格
            </button>
            <button 
              class="tab-button" 
              :class="{ 'active': activeTab === 'stores' }"
              @click="activeTab = 'stores'"
            >
              商店金价
            </button>
          </div>
        </div>
        
        <!-- 银行金价 -->
        <div v-if="activeTab === 'banks'" class="tab-content">
          <div class="section-header">
            <h3 class="section-title">银行金价</h3>
            <p class="section-description">各大银行的黄金产品价格</p>
          </div>
          <div class="data-list">
            <div 
              v-for="(bank, index) in goldData.banks" 
              :key="index"
              class="data-card"
              :style="{ animationDelay: `${index * 0.05}s` }"
            >
              <div class="card-header">
                <h4 class="bank-name">{{ bank.bank }}</h4>
                <span class="price-tag">{{ bank.formatted }}</span>
              </div>
              <div class="card-body">
                <div class="info-item">
                  <span class="info-label">产品：</span>
                  <span class="info-value">{{ bank.product }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">价格：</span>
                  <span class="info-value">{{ bank.price }} {{ bank.unit }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">更新时间：</span>
                  <span class="info-value">{{ bank.updated }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 金属价格 -->
        <div v-if="activeTab === 'metals'" class="tab-content">
          <div class="section-header">
            <h3 class="section-title">金属价格</h3>
            <p class="section-description">各类金属的市场价格</p>
          </div>
          <div class="data-list">
            <div 
              v-for="(metal, index) in goldData.metals" 
              :key="index"
              class="data-card"
              :style="{ animationDelay: `${index * 0.05}s` }"
            >
              <div class="card-header">
                <h4 class="metal-name">{{ metal.name }}</h4>
                <span class="price-tag">{{ metal.today_price }} {{ metal.unit }}</span>
              </div>
              <div class="card-body">
                <div class="info-item">
                  <span class="info-label">今日价格：</span>
                  <span class="info-value">{{ metal.today_price }} {{ metal.unit }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">最高价格：</span>
                  <span class="info-value">{{ metal.high_price }} {{ metal.unit }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">最低价格：</span>
                  <span class="info-value">{{ metal.low_price }} {{ metal.unit }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">卖出价格：</span>
                  <span class="info-value">{{ metal.sell_price }} {{ metal.unit }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">更新时间：</span>
                  <span class="info-value">{{ metal.updated }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 回收价格 -->
        <div v-if="activeTab === 'recycle'" class="tab-content">
          <div class="section-header">
            <h3 class="section-title">回收价格</h3>
            <p class="section-description">各类黄金回收价格</p>
          </div>
          <div class="data-list">
            <div 
              v-for="(recycle, index) in goldData.recycle" 
              :key="index"
              class="data-card"
              :style="{ animationDelay: `${index * 0.05}s` }"
            >
              <div class="card-header">
                <h4 class="recycle-type">{{ recycle.type }}</h4>
                <span class="price-tag">{{ recycle.formatted }}</span>
              </div>
              <div class="card-body">
                <div class="info-item">
                  <span class="info-label">纯度：</span>
                  <span class="info-value">{{ recycle.purity }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">价格：</span>
                  <span class="info-value">{{ recycle.price }} {{ recycle.unit }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">更新时间：</span>
                  <span class="info-value">{{ recycle.updated }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 商店金价 -->
        <div v-if="activeTab === 'stores'" class="tab-content">
          <div class="section-header">
            <h3 class="section-title">商店金价</h3>
            <p class="section-description">各大品牌金店的黄金价格</p>
          </div>
          <div class="data-list">
            <div 
              v-for="(store, index) in goldData.stores" 
              :key="index"
              class="data-card"
              :style="{ animationDelay: `${index * 0.05}s` }"
            >
              <div class="card-header">
                <h4 class="store-brand">{{ store.brand }}</h4>
                <span class="price-tag">{{ store.formatted }}</span>
              </div>
              <div class="card-body">
                <div class="info-item">
                  <span class="info-label">产品：</span>
                  <span class="info-value">{{ store.product }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">价格：</span>
                  <span class="info-value">{{ store.price }} {{ store.unit }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">更新时间：</span>
                  <span class="info-value">{{ store.updated }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 底部信息 -->
        <div class="gold-footer">
          <p class="footer-note">💡 黄金价格仅供参考，实际交易价格以各机构实时报价为准</p>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.gold-price-container {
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
  border-top: 4px solid #f1c40f;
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
  background-color: #f1c40f;
  color: white;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.retry-button:hover {
  background-color: #f39c12;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(241, 196, 15, 0.3);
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
  border-color: #f1c40f;
  color: #f1c40f;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(241, 196, 15, 0.15);
}

/* 黄金价格内容 */
.gold-content {
  background-color: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.6s ease;
}

.gold-content.content-loaded {
  opacity: 1;
  transform: translateY(0);
}

/* 头部信息 */
.gold-header {
  text-align: center;
  margin-bottom: 32px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.gold-title {
  font-size: 32px;
  font-weight: 700;
  color: #323233;
  margin: 0 0 8px;
}

.gold-date {
  font-size: 16px;
  color: #646566;
  margin: 0;
}

/* 标签切换 */
.tab-container {
  margin-bottom: 32px;
}

.tab-list {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 12px;
}

.tab-button {
  padding: 12px 24px;
  border: 1px solid #f0f0f0;
  border-radius: 24px;
  background-color: #f9f9f9;
  color: #646566;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.tab-button:hover {
  background-color: #f1f1f1;
  transform: translateY(-2px);
}

.tab-button.active {
  background-color: #f1c40f;
  color: white;
  border-color: #f1c40f;
  box-shadow: 0 4px 12px rgba(241, 196, 15, 0.3);
}

/* 标签内容 */
.tab-content {
  min-height: 400px;
}

/* 部分头部 */
.section-header {
  margin-bottom: 24px;
}

.section-title {
  font-size: 20px;
  font-weight: 600;
  color: #323233;
  margin: 0 0 8px;
}

.section-description {
  font-size: 14px;
  color: #646566;
  margin: 0;
}

/* 数据列表 */
.data-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.data-card {
  padding: 20px;
  border-radius: 12px;
  background-color: #f9f9f9;
  border: 1px solid #f0f0f0;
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

.data-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  background-color: #f5f5f5;
}

/* 卡片头部 */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.bank-name,
.metal-name,
.recycle-type,
.store-brand {
  font-size: 16px;
  font-weight: 600;
  color: #323233;
  margin: 0;
}

.price-tag {
  padding: 6px 12px;
  border-radius: 4px;
  background-color: #f1c40f;
  color: white;
  font-size: 14px;
  font-weight: 600;
}

/* 卡片内容 */
.card-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-item {
  display: flex;
  gap: 8px;
  font-size: 14px;
}

.info-label {
  color: #969799;
  font-weight: 500;
  min-width: 80px;
}

.info-value {
  color: #646566;
}

/* 底部信息 */
.gold-footer {
  margin-top: 32px;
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
  
  .gold-content {
    padding: 20px;
  }
  
  .gold-title {
    font-size: 28px;
  }
  
  .tab-list {
    gap: 6px;
  }
  
  .tab-button {
    padding: 10px 16px;
    font-size: 13px;
  }
  
  .data-card {
    padding: 16px;
  }
  
  .bank-name,
  .metal-name,
  .recycle-type,
  .store-brand {
    font-size: 15px;
  }
  
  .info-item {
    font-size: 13px;
  }
}

@media (max-width: 480px) {
  .content-area {
    padding: 12px;
  }
  
  .gold-content {
    padding: 16px;
  }
  
  .gold-title {
    font-size: 24px;
  }
  
  .tab-button {
    padding: 8px 12px;
    font-size: 12px;
  }
  
  .data-card {
    padding: 12px;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .info-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
}
</style>