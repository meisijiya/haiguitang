<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { request } from '../../../utils/axios'
import PageHeader from '../../../components/PageHeader.vue'

// 定义请求参数类型
export interface ApifoxModel {
  /**
   * 最大支持 8 天
   */
  days?: string;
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

// 定义响应数据类型
export interface ResponseModel {
  code: number;
  data: Data;
  message: string;
  [property: string]: any;
}

export interface Data {
  daily_forecast: DailyForecast[];
  hourly_forecast: HourlyForecast[];
  location: Location;
  sunrise_sunset: SunriseSunset[];
  [property: string]: any;
}

export interface DailyForecast {
  air_quality: string;
  aqi: number;
  aqi_level: number;
  date: string;
  day_condition: string;
  day_condition_code: string;
  day_weather_icon: string;
  day_wind_direction: string;
  day_wind_power: string;
  max_temperature: number;
  min_temperature: number;
  night_condition: string;
  night_condition_code: string;
  night_weather_icon: string;
  night_wind_direction: string;
  night_wind_power: string;
  [property: string]: any;
}

export interface HourlyForecast {
  condition: string;
  condition_code: string;
  datetime: string;
  temperature: number;
  weather_icon: string;
  wind_direction: string;
  wind_power: string;
  [property: string]: any;
}

export interface Location {
  city: string;
  county: string;
  name: string;
  province: string;
  [property: string]: any;
}

export interface SunriseSunset {
  sunrise: string;
  sunrise_at: number;
  sunrise_desc: string;
  sunset: string;
  sunset_at: number;
  sunset_desc: string;
  [property: string]: any;
}

// 加载状态
const loading = ref(true)
// 预报数据
const forecastData = ref<Data | null>(null)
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
// 预报天数
const forecastDays = ref('2')

/**
 * 获取天气预报数据
 */
const fetchForecast = async () => {
  try {
    loading.value = true
    error.value = ''
    isContentLoaded.value = false
    
    // 构建请求参数
    const params = {
      query: '深圳',
      encoding: 'json',
      days: forecastDays.value
    }
    
    if (locationInput.value.trim()) {
      params.query = locationInput.value.trim()
    }
    
    // 发送请求
    const response = await request.get<ResponseModel>(
      '/v2/weather/forecast',
      { params },
      'https://60s.viki.moe'
    )
    
    if (response.code === 200) {
      forecastData.value = response.data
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
    console.error('获取天气预报失败:', err)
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

/**
 * 选择地区
 */
const selectLocation = (location: string) => {
  locationInput.value = location
  fetchForecast()
}

/**
 * 打开原文链接
 */
const openSourceLink = () => {
  window.open('https://60s.viki.moe', '_blank')
}

// 页面加载时获取数据
onMounted(() => {
  fetchForecast()
})

</script>

<template>
  <div class="forecast-container">
    <!-- 页面标题 -->
    <PageHeader title="天气预报" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 搜索区域 -->
      <div class="search-section">
        <van-field
          v-model="locationInput"
          placeholder="请输入城市名称"
          clearable
          @keyup.enter="fetchForecast"
        />
        <van-button type="primary" size="small" @click="fetchForecast">查询</van-button>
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
      
      <!-- 预报设置 -->
      <div class="forecast-settings">
        <van-field
          v-model="forecastDays"
          type="number"
          label="预报天数"
          placeholder="1-8"
          :min="1"
          :max="8"
          @change="fetchForecast"
        />
      </div>
      
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <van-loading type="spinner" color="#1989fa" />
        <p>正在加载预报数据...</p>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="error-state">
        <van-icon name="warning" size="48" color="#ff4d4f" />
        <p>{{ error }}</p>
        <van-button type="primary" size="small" @click="fetchForecast">重新加载</van-button>
      </div>
      
      <!-- 数据展示 -->
      <div v-else-if="forecastData" class="forecast-content">
        <!-- 位置信息 -->
        <div class="location-info">
          <h3>{{ forecastData.location.city }}, {{ forecastData.location.province }}</h3>
          <p>{{ forecastData.location.name }}</p>
        </div>
        
        <!-- 日出日落信息 -->
        <div class="section sunrise-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">日出日落</h2>
          <div class="sunrise-content">
            <div v-for="(item, index) in forecastData.sunrise_sunset" :key="index" class="sunrise-item">
              <div class="sunrise-detail">
                <h3>日出</h3>
                <div class="sunrise-time">{{ item.sunrise }}</div>
                <p class="sunrise-desc">{{ item.sunrise_desc }}</p>
              </div>
              <div class="sunset-detail">
                <h3>日落</h3>
                <div class="sunset-time">{{ item.sunset }}</div>
                <p class="sunset-desc">{{ item.sunset_desc }}</p>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 每日预报 -->
        <div class="section daily-forecast-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">每日预报</h2>
          <div class="daily-forecasts">
            <div v-for="(day, index) in forecastData.daily_forecast" :key="index" class="daily-card">
              <div class="daily-header">
                <h3 class="date">{{ day.date }}</h3>
                <div class="temperature-range">
                  <span class="max-temp">{{ day.max_temperature }}°C</span>
                  <span class="temp-divider">/</span>
                  <span class="min-temp">{{ day.min_temperature }}°C</span>
                </div>
              </div>
              <div class="daily-conditions">
                <div class="day-condition">
                  <span class="condition-label">白天:</span>
                  <span class="condition-text">{{ day.day_condition }}</span>
                  <span class="wind-info">{{ day.day_wind_direction }} {{ day.day_wind_power }}</span>
                </div>
                <div class="night-condition">
                  <span class="condition-label">夜间:</span>
                  <span class="condition-text">{{ day.night_condition }}</span>
                  <span class="wind-info">{{ day.night_wind_direction }} {{ day.night_wind_power }}</span>
                </div>
              </div>
              <div class="air-quality">
                <span class="aqi-label">空气质量:</span>
                <span class="aqi-value">{{ day.air_quality }}</span>
                <span class="aqi-number">(AQI: {{ day.aqi }})</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 每小时预报 -->
        <div class="section hourly-forecast-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">每小时预报</h2>
          <div class="hourly-forecasts">
            <div v-for="(hour, index) in forecastData.hourly_forecast" :key="index" class="hourly-card">
              <div class="hour-time">{{ hour.datetime }}</div>
              <div class="hour-temp">{{ hour.temperature }}°C</div>
              <div class="hour-condition">{{ hour.condition }}</div>
              <div class="hour-wind">{{ hour.wind_direction }} {{ hour.wind_power }}</div>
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
.forecast-container {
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
  margin-bottom: 16px;
}

.location-tag {
  cursor: pointer;
  transition: all 0.3s ease;
}

.location-tag:hover {
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 预报设置 */
.forecast-settings {
  margin-bottom: 24px;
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

/* 预报内容 */
.forecast-content {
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

/* 日出日落 */
.sunrise-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.sunrise-item {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.sunrise-detail, .sunset-detail {
  text-align: center;
  padding: 16px;
  background-color: #f8f8f8;
  border-radius: 8px;
}

.sunrise-detail h3, .sunset-detail h3 {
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

/* 每日预报 */
.daily-forecasts {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.daily-card {
  padding: 16px;
  background-color: #f8f8f8;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.daily-card:hover {
  background-color: #f0f0f0;
  transform: translateY(-2px);
}

.daily-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.date {
  font-size: 16px;
  font-weight: 600;
  color: #323233;
  margin: 0;
}

.temperature-range {
  display: flex;
  align-items: center;
  gap: 8px;
}

.max-temp {
  font-size: 16px;
  font-weight: 700;
  color: #ff4d4f;
}

.temp-divider {
  font-size: 14px;
  color: #969799;
}

.min-temp {
  font-size: 16px;
  font-weight: 700;
  color: #1890ff;
}

.daily-conditions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.day-condition, .night-condition {
  display: flex;
  align-items: center;
  gap: 12px;
}

.condition-label {
  font-size: 14px;
  color: #969799;
  min-width: 60px;
}

.condition-text {
  font-size: 14px;
  color: #323233;
  flex: 1;
}

.wind-info {
  font-size: 12px;
  color: #646566;
}

.air-quality {
  display: flex;
  align-items: center;
  gap: 8px;
}

.aqi-label {
  font-size: 14px;
  color: #969799;
}

.aqi-value {
  font-size: 14px;
  font-weight: 500;
  color: #323233;
}

.aqi-number {
  font-size: 12px;
  color: #646566;
}

/* 每小时预报 */
.hourly-forecasts {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 12px;
  overflow-x: auto;
  padding-bottom: 12px;
}

.hourly-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px;
  background-color: #f8f8f8;
  border-radius: 8px;
  text-align: center;
  transition: all 0.3s ease;
}

.hourly-card:hover {
  background-color: #f0f0f0;
  transform: translateY(-2px);
}

.hour-time {
  font-size: 12px;
  color: #646566;
}

.hour-temp {
  font-size: 16px;
  font-weight: 700;
  color: #323233;
}

.hour-condition {
  font-size: 12px;
  color: #646566;
  line-height: 1.2;
}

.hour-wind {
  font-size: 12px;
  color: #969799;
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
  
  .section {
    padding: 16px;
  }
  
  .sunrise-item {
    grid-template-columns: 1fr;
  }
  
  .hourly-forecasts {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  }
  
  .hourly-card {
    padding: 12px;
  }
  
  .daily-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .day-condition, .night-condition {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
  
  .condition-label {
    min-width: auto;
  }
}
</style>