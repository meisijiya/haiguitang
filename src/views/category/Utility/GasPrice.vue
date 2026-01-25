<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { request } from '../../../utils/axios'
import PageHeader from '../../../components/PageHeader.vue'

const loading = ref(true)
const gasData = ref<any>(null)
const error = ref<string>('')

// 获取汽油价格数据
const fetchGasPrice = async () => {
  try {
    loading.value = true
    error.value = ''
    
    const response = await request.get<any>('/v2/gas-price')
    
    if (response.code === 200) {
      gasData.value = response.data
    } else {
      error.value = '获取数据失败'
      showToast({
        message: '获取数据失败',
        type: 'fail'
      })
    }
  } catch (err) {
    console.error('获取汽油价格失败:', err)
    error.value = '网络错误，请稍后重试'
    showToast({
      message: '网络错误，请稍后重试',
      type: 'fail'
    })
  } finally {
    loading.value = false
  }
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
        <van-loading type="spinner" color="#1989fa" />
        <p>正在加载汽油价格...</p>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="error-state">
        <van-icon name="warning" size="48" color="#ff4d4f" />
        <p>{{ error }}</p>
        <van-button type="primary" size="small" @click="fetchGasPrice">重新加载</van-button>
      </div>
      
      <!-- 数据展示 -->
      <div v-else-if="gasData" class="gas-content">
        <div v-for="(item, index) in gasData.prices" :key="index" class="gas-item">
          <div class="gas-label">{{ item.type }}</div>
          <div class="gas-value">{{ item.price }}</div>
        </div>
        <div class="gas-item">
          <div class="gas-label">更新时间</div>
          <div class="gas-value">{{ gasData.updateTime }}</div>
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
}

.error-state p {
  font-size: 14px;
  color: #646566;
  margin: 0;
}

/* 汽油价格内容 */
.gas-content {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.gas-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.gas-item:last-child {
  border-bottom: none;
}

.gas-label {
  font-size: 14px;
  color: #646566;
}

.gas-value {
  font-size: 16px;
  font-weight: 500;
  color: #323233;
}

/* 适配移动端 */
@media (max-width: 480px) {
  .content-area {
    padding: 16px;
  }
  
  .gas-content {
    padding: 16px;
  }
}
</style>