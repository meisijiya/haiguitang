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
  countdown: Countdown;
  currentHoliday: null;
  date: DateObject;
  moyuQuote: string;
  nextHoliday: NextHoliday;
  nextWeekend: NextWeekend;
  progress: Progress;
  today: Today;
  [property: string]: any;
}

export interface Countdown {
  toFriday: number;
  toMonthEnd: number;
  toWeekEnd: number;
  toYearEnd: number;
  [property: string]: any;
}

export interface DateObject {
  dayOfWeek: number;
  gregorian: string;
  lunar: Lunar;
  weekday: string;
  [property: string]: any;
}

export interface Lunar {
  day: number;
  dayCN: string;
  dayGanZhi: string;
  isLeapMonth: boolean;
  month: number;
  monthCN: string;
  monthGanZhi: string;
  year: number;
  yearCN: string;
  yearGanZhi: string;
  zodiac: string;
  [property: string]: any;
}

export interface NextHoliday {
  date: string;
  duration: number;
  name: string;
  until: number;
  workdays: string[];
  [property: string]: any;
}

export interface NextWeekend {
  date: string;
  daysUntil: number;
  weekday: string;
  [property: string]: any;
}

export interface Progress {
  month: Month;
  week: Week;
  year: Year;
  [property: string]: any;
}

export interface Month {
  passed: number;
  percentage: number;
  remaining: number;
  total: number;
  [property: string]: any;
}

export interface Week {
  passed: number;
  percentage: number;
  remaining: number;
  total: number;
  [property: string]: any;
}

export interface Year {
  passed: number;
  percentage: number;
  remaining: number;
  total: number;
  [property: string]: any;
}

export interface Today {
  holidayName: null;
  isHoliday: boolean;
  isWeekend: boolean;
  isWorkday: boolean;
  lunarFestivals: string[];
  solarTerm: null;
  [property: string]: any;
}

// 加载状态
const loading = ref(true)
// 摸鱼日报数据
const moyuData = ref<Data | null>(null)
// 错误信息
const error = ref<string>('')
// 内容加载完成状态（用于动画效果）
const isContentLoaded = ref(false)

/**
 * 获取摸鱼日报数据
 */
const fetchMoyu = async () => {
  try {
    loading.value = true
    error.value = ''
    isContentLoaded.value = false
    
    // 构建请求参数
    const params = {
      encoding: 'json'
    }
    
    // 发送请求
    const response = await request.get<ApifoxModel>(
      '/v2/moyu',
      { params },
      'https://60s.viki.moe'
    )
    
    if (response.code === 200) {
      moyuData.value = response.data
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
    console.error('获取摸鱼日报失败:', err)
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
 * 打开原文链接
 */
const openSourceLink = () => {
  window.open('https://60s.viki.moe', '_blank')
}

// 页面加载时获取数据
onMounted(() => {
  fetchMoyu()
})

</script>

<template>
  <div class="moyu-container">
    <!-- 页面标题 -->
    <PageHeader title="摸鱼日报" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <van-loading type="spinner" color="#1989fa" />
        <p>正在加载摸鱼日报...</p>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="error-state">
        <van-icon name="warning" size="48" color="#ff4d4f" />
        <p>{{ error }}</p>
        <van-button type="primary" size="small" @click="fetchMoyu">重新加载</van-button>
      </div>
      
      <!-- 数据展示 -->
      <div v-else-if="moyuData" class="moyu-content">
        <!-- 摸鱼语录 -->
        <div class="section quote-section" :class="{ 'fade-in': isContentLoaded }">
          <div class="quote-content">
            <p class="moyu-quote">{{ moyuData.moyuQuote }}</p>
          </div>
        </div>
        
        <!-- 日期信息 -->
        <div class="section date-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">日期信息</h2>
          <div class="date-info">
            <div class="date-item">
              <span class="label">公历日期</span>
              <span class="value">{{ moyuData.date.gregorian }}</span>
            </div>
            <div class="date-item">
              <span class="label">农历日期</span>
              <span class="value">{{ moyuData.date.lunar.yearCN }}年 {{ moyuData.date.lunar.monthCN }} {{ moyuData.date.lunar.dayCN }}</span>
            </div>
            <div class="date-item">
              <span class="label">星期</span>
              <span class="value">{{ moyuData.date.weekday }}</span>
            </div>
            <div class="date-item">
              <span class="label">天干地支</span>
              <span class="value">{{ moyuData.date.lunar.yearGanZhi }}年 {{ moyuData.date.lunar.monthGanZhi }}月 {{ moyuData.date.lunar.dayGanZhi }}日</span>
            </div>
            <div class="date-item">
              <span class="label">生肖</span>
              <span class="value">{{ moyuData.date.lunar.zodiac }}</span>
            </div>
          </div>
        </div>
        
        <!-- 倒计时信息 -->
        <div class="section countdown-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">倒计时</h2>
          <div class="countdown-grid">
            <div class="countdown-card">
              <div class="countdown-value">{{ moyuData.countdown.toWeekEnd }}</div>
              <div class="countdown-label">距离周末</div>
            </div>
            <div class="countdown-card">
              <div class="countdown-value">{{ moyuData.countdown.toFriday }}</div>
              <div class="countdown-label">距离周五</div>
            </div>
            <div class="countdown-card">
              <div class="countdown-value">{{ moyuData.countdown.toMonthEnd }}</div>
              <div class="countdown-label">距离月底</div>
            </div>
            <div class="countdown-card">
              <div class="countdown-value">{{ moyuData.countdown.toYearEnd }}</div>
              <div class="countdown-label">距离年底</div>
            </div>
          </div>
        </div>
        
        <!-- 进度信息 -->
        <div class="section progress-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">时间进度</h2>
          <div class="progress-items">
            <div class="progress-item">
              <div class="progress-header">
                <span class="progress-label">本周进度</span>
                <span class="progress-percentage">{{ moyuData.progress.week.percentage }}%</span>
              </div>
              <van-progress 
                :percentage="moyuData.progress.week.percentage" 
                :color="'#1989fa'"
              />
              <div class="progress-detail">
                <span>已过 {{ moyuData.progress.week.passed }} 天</span>
                <span>剩余 {{ moyuData.progress.week.remaining }} 天</span>
              </div>
            </div>
            <div class="progress-item">
              <div class="progress-header">
                <span class="progress-label">本月进度</span>
                <span class="progress-percentage">{{ moyuData.progress.month.percentage }}%</span>
              </div>
              <van-progress 
                :percentage="moyuData.progress.month.percentage" 
                :color="'#52c41a'"
              />
              <div class="progress-detail">
                <span>已过 {{ moyuData.progress.month.passed }} 天</span>
                <span>剩余 {{ moyuData.progress.month.remaining }} 天</span>
              </div>
            </div>
            <div class="progress-item">
              <div class="progress-header">
                <span class="progress-label">本年进度</span>
                <span class="progress-percentage">{{ moyuData.progress.year.percentage }}%</span>
              </div>
              <van-progress 
                :percentage="moyuData.progress.year.percentage" 
                :color="'#fa8c16'"
              />
              <div class="progress-detail">
                <span>已过 {{ moyuData.progress.year.passed }} 天</span>
                <span>剩余 {{ moyuData.progress.year.remaining }} 天</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 节假日信息 -->
        <div class="section holiday-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">节假日信息</h2>
          <div class="holiday-info">
            <div class="holiday-item">
              <h3>下一个周末</h3>
              <div class="holiday-detail">
                <p>日期: {{ moyuData.nextWeekend.date }}</p>
                <p>星期: {{ moyuData.nextWeekend.weekday }}</p>
                <p>还有 {{ moyuData.nextWeekend.daysUntil }} 天</p>
              </div>
            </div>
            <div class="holiday-item">
              <h3>下一个假期</h3>
              <div class="holiday-detail">
                <p>名称: {{ moyuData.nextHoliday.name }}</p>
                <p>日期: {{ moyuData.nextHoliday.date }}</p>
                <p>假期天数: {{ moyuData.nextHoliday.duration }} 天</p>
                <p>还有 {{ moyuData.nextHoliday.until }} 天</p>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 今日状态 -->
        <div class="section today-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">今日状态</h2>
          <div class="today-info">
            <div class="today-item">
              <span class="label">是否工作日</span>
              <span class="value">{{ moyuData.today.isWorkday ? '是' : '否' }}</span>
            </div>
            <div class="today-item">
              <span class="label">是否周末</span>
              <span class="value">{{ moyuData.today.isWeekend ? '是' : '否' }}</span>
            </div>
            <div class="today-item">
              <span class="label">是否假期</span>
              <span class="value">{{ moyuData.today.isHoliday ? '是' : '否' }}</span>
            </div>
            <div v-if="moyuData.today.lunarFestivals && moyuData.today.lunarFestivals.length > 0" class="today-item">
              <span class="label">农历节日</span>
              <span class="value">{{ moyuData.today.lunarFestivals.join('、') }}</span>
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
.moyu-container {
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

/* 摸鱼内容 */
.moyu-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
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

/* 摸鱼语录 */
.quote-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-align: center;
}

.quote-content {
  padding: 24px;
}

.moyu-quote {
  font-size: 18px;
  font-weight: 500;
  line-height: 1.6;
  margin: 0;
  font-style: italic;
}

/* 日期信息 */
.date-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.date-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background-color: #f8f8f8;
  border-radius: 8px;
}

.date-item .label {
  font-size: 14px;
  color: #969799;
}

.date-item .value {
  font-size: 14px;
  font-weight: 500;
  color: #323233;
}

/* 倒计时信息 */
.countdown-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 16px;
}

.countdown-card {
  background-color: #f8f8f8;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  transition: all 0.3s ease;
}

.countdown-card:hover {
  background-color: #f0f0f0;
  transform: translateY(-2px);
}

.countdown-value {
  font-size: 24px;
  font-weight: 700;
  color: #1989fa;
  margin-bottom: 8px;
}

.countdown-label {
  font-size: 14px;
  color: #646566;
}

/* 进度信息 */
.progress-items {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.progress-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.progress-label {
  font-size: 14px;
  color: #646566;
}

.progress-percentage {
  font-size: 14px;
  font-weight: 600;
  color: #323233;
}

.progress-detail {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #969799;
}

/* 节假日信息 */
.holiday-info {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.holiday-item {
  background-color: #f8f8f8;
  border-radius: 8px;
  padding: 16px;
}

.holiday-item h3 {
  font-size: 14px;
  font-weight: 600;
  color: #323233;
  margin: 0 0 12px 0;
}

.holiday-detail {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.holiday-detail p {
  font-size: 14px;
  color: #646566;
  margin: 0;
}

/* 今日状态 */
.today-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.today-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background-color: #f8f8f8;
  border-radius: 8px;
}

.today-item .label {
  font-size: 14px;
  color: #969799;
}

.today-item .value {
  font-size: 14px;
  font-weight: 500;
  color: #323233;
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
  
  .quote-content {
    padding: 16px;
  }
  
  .moyu-quote {
    font-size: 16px;
  }
  
  .countdown-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .countdown-card {
    padding: 16px;
  }
  
  .countdown-value {
    font-size: 20px;
  }
}
</style>