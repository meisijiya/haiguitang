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
  query?: string;
  [property: string]: any;
}


export interface Data {
  air_quality: AirQuality;
  alerts: Alert[];
  life_indices: LifeIndex[];
  location: Location;
  sunrise: Sunrise;
  weather: Weather;
  [property: string]: any;
}

export interface AirQuality {
  aqi: number;
  co: number;
  level: number;
  no2: number;
  o3: number;
  pm10: number;
  pm25: number;
  quality: string;
  rank: number;
  so2: number;
  total_cities: number;
  updated: string;
  updated_at: number;
  [property: string]: any;
}

export interface Alert {
  city?: string;
  county?: string;
  detail?: string;
  level?: string;
  level_code?: string;
  province?: string;
  type?: string;
  updated?: string;
  updated_at?: number;
  [property: string]: any;
}

export interface LifeIndex {
  description: string;
  key: string;
  level: string;
  name: string;
  [property: string]: any;
}

export interface Location {
  city: string;
  county: string;
  name: string;
  province: string;
  [property: string]: any;
}

export interface Sunrise {
  sunrise: string;
  sunrise_at: number;
  sunrise_desc: string;
  sunset: string;
  sunset_at: number;
  sunset_desc: string;
  [property: string]: any;
}

export interface Weather {
  condition: string;
  condition_code: string;
  humidity: number;
  precipitation: number;
  pressure: number;
  temperature: number;
  updated: string;
  updated_at: number;
  weather_colors: string[];
  weather_icon: string;
  wind_direction: string;
  wind_power: string;
  [property: string]: any;
}

// 加载状态
const loading = ref(true)
// 天气数据
const weatherData = ref<Data | null>(null)
// 错误信息
const error = ref<string>('')
// 内容加载完成状态（用于动画效果）
const isContentLoaded = ref(false)
// 地区输入
const locationInput = ref('')
// 常用地区列表
const commonLocations = [
  '北京', '上海', '广州', '深圳', '杭州',
  '成都', '武汉', '西安', '南京', '重庆'
]

// 获取天气数据
const fetchWeather = async () => {
  try {
    loading.value = true
    error.value = ''
    isContentLoaded.value = false
    
    // 构建请求参数
    const params = {
      query: '深圳',
      encoding: 'json'
    }
    
    if (locationInput.value.trim()) {
      params.query = locationInput.value.trim()
      console.log('请求参数:', params)
    }
    
    // 发送请求
    const response = await request.get<ApifoxModel>(
      '/v2/weather',
      { params },
      'https://60s.viki.moe'
    )
    
    if (response.code === 200) {
      weatherData.value = response.data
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
    console.error('获取天气失败:', err)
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
const selectLocation = (location: string) => {
  locationInput.value = location
  fetchWeather()
}

// 页面加载时获取数据
onMounted(() => {
  fetchWeather()
})

// 添加打开链接的方法
const openSourceLink = () => {
  window.open('https://60s.viki.moe', '_blank')
}

</script>

<template>
  <div class="weather-container">
    <!-- 页面标题 -->
    <PageHeader title="实时天气" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 搜索区域 -->
      <div class="search-section">
        <van-field
          v-model="locationInput"
          placeholder="请输入城市名称"
          clearable
          @keyup.enter="fetchWeather"
        />
        <van-button type="primary" size="small" @click="fetchWeather">查询</van-button>
      </div>
      
      <!-- 常用地区 -->
      <div class="common-locations">
        <van-tag 
          v-for="location in commonLocations" 
          :key="location"
          @click="selectLocation(location)"
          class="location-tag"
        >
          {{ location }}
        </van-tag>
      </div>
      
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
        <!-- 位置信息 -->
        <div class="location-info">
          <h3>{{ weatherData.location.city }}, {{ weatherData.location.province }}</h3>
          <p>{{ weatherData.location.name }}</p>
        </div>
        
        <!-- 基本天气信息 -->
        <div class="weather-main" :class="{ 'fade-in': isContentLoaded }">
          <div class="weather-temp">{{ weatherData.weather.temperature }}°C</div>
          <div class="weather-condition">{{ weatherData.weather.condition }}</div>
          <div class="weather-info">
            <div class="weather-item">
              <span class="label">湿度</span>
              <span class="value">{{ weatherData.weather.humidity }}%</span>
            </div>
            <div class="weather-item">
              <span class="label">风力</span>
              <span class="value">{{ weatherData.weather.wind_direction }} {{ weatherData.weather.wind_power }}</span>
            </div>
            <div class="weather-item">
              <span class="label">气压</span>
              <span class="value">{{ weatherData.weather.pressure }}hPa</span>
            </div>
            <div class="weather-item">
              <span class="label">降水</span>
              <span class="value">{{ weatherData.weather.precipitation }}mm</span>
            </div>
          </div>
          <div class="updated-time">更新时间: {{ weatherData.weather.updated }}</div>
        </div>
        
        <!-- 空气质量 -->
        <div class="section air-quality-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">空气质量</h2>
          <div class="air-quality-content">
            <div class="aqi-main">
              <div class="aqi-value">{{ weatherData.air_quality.aqi }}</div>
              <div class="aqi-quality">{{ weatherData.air_quality.quality }}</div>
              <div class="aqi-level">等级: {{ weatherData.air_quality.level }}</div>
            </div>
            <div class="aqi-details">
              <div class="aqi-item">
                <span class="label">PM2.5</span>
                <span class="value">{{ weatherData.air_quality.pm25 }}</span>
              </div>
              <div class="aqi-item">
                <span class="label">PM10</span>
                <span class="value">{{ weatherData.air_quality.pm10 }}</span>
              </div>
              <div class="aqi-item">
                <span class="label">O₃</span>
                <span class="value">{{ weatherData.air_quality.o3 }}</span>
              </div>
              <div class="aqi-item">
                <span class="label">NO₂</span>
                <span class="value">{{ weatherData.air_quality.no2 }}</span>
              </div>
              <div class="aqi-item">
                <span class="label">SO₂</span>
                <span class="value">{{ weatherData.air_quality.so2 }}</span>
              </div>
              <div class="aqi-item">
                <span class="label">CO</span>
                <span class="value">{{ weatherData.air_quality.co }}</span>
              </div>
            </div>
            <div class="updated-time">更新时间: {{ weatherData.air_quality.updated }}</div>
          </div>
        </div>
        
        <!-- 生活指数 -->
        <div class="section life-index-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">生活指数</h2>
          <div class="life-indices">
            <div v-for="index in weatherData.life_indices" :key="index.key" class="life-index-card">
              <div class="life-index-header">
                <h3 class="life-index-name">{{ index.name }}</h3>
                <span class="life-index-level">{{ index.level }}</span>
              </div>
              <p class="life-index-description">{{ index.description }}</p>
            </div>
          </div>
        </div>
        
        <!-- 日出日落 -->
        <div class="section sunrise-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">日出日落</h2>
          <div class="sunrise-content">
            <div class="sunrise-item">
              <h3>日出</h3>
              <div class="sunrise-time">{{ weatherData.sunrise.sunrise }}</div>
              <p class="sunrise-desc">{{ weatherData.sunrise.sunrise_desc }}</p>
            </div>
            <div class="sunset-item">
              <h3>日落</h3>
              <div class="sunset-time">{{ weatherData.sunrise.sunset }}</div>
              <p class="sunset-desc">{{ weatherData.sunrise.sunset_desc }}</p>
            </div>
          </div>
        </div>
        
        <!-- 预警信息 -->
        <div v-if="weatherData.alerts && weatherData.alerts.length > 0" class="section alerts-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">预警信息</h2>
          <div class="alerts">
            <div v-for="(alert, index) in weatherData.alerts" :key="index" class="alert-card">
              <div class="alert-header">
                <h3 class="alert-type">{{ alert.type }}</h3>
                <span class="alert-level">{{ alert.level }}</span>
              </div>
              <p class="alert-detail">{{ alert.detail }}</p>
              <p class="alert-location">{{ alert.province }} {{ alert.city }} {{ alert.county }}</p>
              <p class="alert-updated">更新时间: {{ alert.updated }}</p>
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

/* 主内容区 */
.content-area {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

/* 搜索区域 */
.search-section {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  align-items: end;
}

.search-section .van-field {
  flex: 1;
}

/* 常用地区 */
.common-locations {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;
}

.location-tag {
  cursor: pointer;
  transition: all 0.3s ease;
}

.location-tag:hover {
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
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
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 位置信息 */
.location-info {
  background-color: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  text-align: center;
}

.location-info h3 {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
  margin: 0 0 4px 0;
}

.location-info p {
  font-size: 14px;
  color: #646566;
  margin: 0;
}

/* 基本天气信息 */
.weather-main {
  background-color: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  text-align: center;
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.6s ease;
}

.weather-main.fade-in {
  opacity: 1;
  transform: translateY(0);
}

.weather-temp {
  font-size: 48px;
  font-weight: 700;
  color: #323233;
  margin-bottom: 8px;
}

.weather-condition {
  font-size: 18px;
  color: #646566;
  margin-bottom: 16px;
}

.weather-info {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-bottom: 16px;
  padding: 16px;
  background-color: #f8f8f8;
  border-radius: 8px;
}

.weather-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.weather-item .label {
  font-size: 14px;
  color: #969799;
}

.weather-item .value {
  font-size: 16px;
  font-weight: 500;
  color: #323233;
}

.updated-time {
  font-size: 12px;
  color: #969799;
  margin-top: 8px;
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

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #323233;
  margin: 0 0 16px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

/* 空气质量 */
.air-quality-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.aqi-main {
  text-align: center;
  padding: 16px;
  background-color: #f8f8f8;
  border-radius: 8px;
}

.aqi-value {
  font-size: 36px;
  font-weight: 700;
  color: #323233;
  margin-bottom: 8px;
}

.aqi-quality {
  font-size: 18px;
  color: #646566;
  margin-bottom: 4px;
}

.aqi-level {
  font-size: 14px;
  color: #969799;
}

.aqi-details {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.aqi-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px;
  background-color: #f8f8f8;
  border-radius: 8px;
}

.aqi-item .label {
  font-size: 12px;
  color: #969799;
}

.aqi-item .value {
  font-size: 14px;
  font-weight: 500;
  color: #323233;
}

/* 生活指数 */
.life-indices {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.life-index-card {
  padding: 16px;
  background-color: #f8f8f8;
  border-radius: 8px;
}

.life-index-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.life-index-name {
  font-size: 14px;
  font-weight: 600;
  color: #323233;
  margin: 0;
}

.life-index-level {
  font-size: 12px;
  padding: 2px 8px;
  background-color: #e6f7ff;
  color: #1890ff;
  border-radius: 10px;
}

.life-index-description {
  font-size: 12px;
  color: #646566;
  margin: 0;
  line-height: 1.4;
}

/* 日出日落 */
.sunrise-content {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.sunrise-item, .sunset-item {
  text-align: center;
  padding: 16px;
  background-color: #f8f8f8;
  border-radius: 8px;
}

.sunrise-item h3, .sunset-item h3 {
  font-size: 14px;
  font-weight: 600;
  color: #323233;
  margin: 0 0 8px 0;
}

.sunrise-time, .sunset-time {
  font-size: 18px;
  font-weight: 700;
  color: #323233;
  margin-bottom: 8px;
}

.sunrise-desc, .sunset-desc {
  font-size: 12px;
  color: #646566;
  margin: 0;
}

/* 预警信息 */
.alerts {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.alert-card {
  padding: 16px;
  background-color: #fff1f0;
  border-radius: 8px;
  border-left: 4px solid #ff4d4f;
}

.alert-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.alert-type {
  font-size: 14px;
  font-weight: 600;
  color: #323233;
  margin: 0;
}

.alert-level {
  font-size: 12px;
  padding: 2px 8px;
  background-color: #ff4d4f;
  color: white;
  border-radius: 10px;
}

.alert-detail {
  font-size: 12px;
  color: #646566;
  margin: 0 0 8px 0;
  line-height: 1.4;
}

.alert-location {
  font-size: 12px;
  color: #969799;
  margin: 0 0 4px 0;
}

.alert-updated {
  font-size: 12px;
  color: #969799;
  margin: 0;
}

/* 原文跳转 */
.source-link {
  margin-top: 20px;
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
  
  .weather-main {
    padding: 16px;
  }
  
  .weather-temp {
    font-size: 36px;
  }
  
  .weather-info {
    grid-template-columns: 1fr;
  }
  
  .aqi-details {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .life-indices {
    grid-template-columns: 1fr;
  }
  
  .sunrise-content {
    grid-template-columns: 1fr;
  }
  
  .section {
    padding: 16px;
  }
}
</style>