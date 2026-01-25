<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { request } from '../../../utils/axios'
import PageHeader from '../../../components/PageHeader.vue'

const loading = ref(true)
const weatherData = ref<any>(null)
const error = ref<string>('')

// 获取天气数据
const fetchWeather = async () => {
  try {
    loading.value = true
    error.value = ''
    
    const response = await request.get<any>('/v2/weather')
    
    if (response.code === 200) {
      weatherData.value = response.data
    } else {
      error.value = '获取数据失败'
      showToast({
        message: '获取数据失败',
        type: 'fail'
      })
    }
  } catch (err) {
    console.error('获取天气失败:', err)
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
  fetchWeather()
})
</script>

<template>
  <div class="weather-container">
    <!-- 页面标题 -->
    <PageHeader title="实时天气" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <van-loading type="spinner" color="#1989fa" />
        <p>正在加载天气数据...</p>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="error-state">
        <van-icon name="warning" size="48" color="#ff4d4f" />
        <p>{{ error }}</p>
        <van-button type="primary" size="small" @click="fetchWeather">重新加载</van-button>
      </div>
      
      <!-- 数据展示 -->
      <div v-else-if="weatherData" class="weather-content">
        <div class="weather-main">
          <div class="weather-temp">{{ weatherData.temperature }}</div>
          <div class="weather-desc">{{ weatherData.description }}</div>
        </div>
        <div class="weather-details">
          <div class="weather-item">
            <div class="weather-label">湿度</div>
            <div class="weather-value">{{ weatherData.humidity }}</div>
          </div>
          <div class="weather-item">
            <div class="weather-label">风力</div>
            <div class="weather-value">{{ weatherData.wind }}</div>
          </div>
          <div class="weather-item">
            <div class="weather-label">气压</div>
            <div class="weather-value">{{ weatherData.pressure }}</div>
          </div>
          <div class="weather-item">
            <div class="weather-label">更新时间</div>
            <div class="weather-value">{{ weatherData.updateTime }}</div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.weather-container {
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

/* 天气内容 */
.weather-content {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.weather-main {
  text-align: center;
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.weather-temp {
  font-size: 48px;
  font-weight: 700;
  color: #323233;
  margin-bottom: 8px;
}

.weather-desc {
  font-size: 18px;
  color: #646566;
}

.weather-details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.weather-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.weather-label {
  font-size: 14px;
  color: #969799;
}

.weather-value {
  font-size: 16px;
  font-weight: 500;
  color: #323233;
}

/* 适配移动端 */
@media (max-width: 480px) {
  .content-area {
    padding: 16px;
  }
  
  .weather-content {
    padding: 16px;
  }
  
  .weather-temp {
    font-size: 36px;
  }
  
  .weather-details {
    grid-template-columns: 1fr;
  }
}
</style>