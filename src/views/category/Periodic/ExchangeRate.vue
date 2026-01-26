<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { request } from '../../../utils/axios'
import PageHeader from '../../../components/PageHeader.vue'

// 定义响应数据类型
interface ExchangeRateResponse {
  code: number
  message: string
  data: {
    base_code: string
    updated: string
    updated_at: number
    next_updated: string
    next_updated_at: number
    rates: Array<{
      currency: string
      rate: number
    }>
  }
}

// 响应数据
const rateData = ref<any>(null)
// 加载状态
const loading = ref(false)
// 错误信息
const error = ref<string>('')
// 内容加载完成状态（用于动画效果）
const isContentLoaded = ref(false)

// 请求参数
const requestParams = ref({
  currency: 'CNY',
  encoding: 'json'
})

// 常用货币列表
const commonCurrencies = [
  { code: 'CNY', name: '人民币' },
  { code: 'USD', name: '美元' },
  { code: 'EUR', name: '欧元' },
  { code: 'JPY', name: '日元' },
  { code: 'GBP', name: '英镑' },
  { code: 'AUD', name: '澳元' },
  { code: 'CAD', name: '加元' },
  { code: 'HKD', name: '港币' },
  { code: 'SGD', name: '新加坡元' },
  { code: 'KRW', name: '韩元' }
]

// 所有货币列表（包含常用货币）
const allCurrencies = [
  ...commonCurrencies,
  { code: 'AED', name: '阿联酋迪拉姆' },
  { code: 'AFN', name: '阿富汗尼' },
  { code: 'ALL', name: '阿尔巴尼亚列克' },
  { code: 'AMD', name: '亚美尼亚德拉姆' },
  { code: 'ANG', name: '荷属安的列斯盾' },
  { code: 'AOA', name: '安哥拉宽扎' },
  { code: 'ARS', name: '阿根廷比索' },
  { code: 'AWG', name: '阿鲁巴弗罗林' },
  { code: 'AZN', name: '阿塞拜疆马纳特' },
  { code: 'BAM', name: '波黑可兑换马克' },
  { code: 'BBD', name: '巴巴多斯元' },
  { code: 'BDT', name: '孟加拉塔卡' },
  { code: 'BGN', name: '保加利亚列弗' },
  { code: 'BHD', name: '巴林第纳尔' },
  { code: 'BIF', name: '布隆迪法郎' },
  { code: 'BMD', name: '百慕大元' },
  { code: 'BND', name: '文莱元' },
  { code: 'BOB', name: '玻利维亚诺' },
  { code: 'BRL', name: '巴西雷亚尔' },
  { code: 'BSD', name: '巴哈马元' },
  { code: 'BTN', name: '不丹努尔特鲁姆' },
  { code: 'BWP', name: '博茨瓦纳普拉' },
  { code: 'BYN', name: '白俄罗斯卢布' },
  { code: 'BZD', name: '伯利兹元' },
  { code: 'CDF', name: '刚果法郎' },
  { code: 'CHF', name: '瑞士法郎' },
  { code: 'CLP', name: '智利比索' },
  { code: 'COP', name: '哥伦比亚比索' },
  { code: 'CRC', name: '哥斯达黎加科朗' },
  { code: 'CUP', name: '古巴比索' },
  { code: 'CVE', name: '佛得角埃斯库多' },
  { code: 'CZK', name: '捷克克朗' },
  { code: 'DJF', name: '吉布提法郎' },
  { code: 'DKK', name: '丹麦克朗' },
  { code: 'DOP', name: '多米尼加比索' },
  { code: 'DZD', name: '阿尔及利亚第纳尔' },
  { code: 'EGP', name: '埃及镑' },
  { code: 'ERN', name: '厄立特里亚纳克法' },
  { code: 'ETB', name: '埃塞俄比亚比尔' },
  { code: 'FJD', name: '斐济元' },
  { code: 'FKP', name: '福克兰群岛镑' },
  { code: 'GEL', name: '格鲁吉亚拉里' },
  { code: 'GGP', name: '根西岛镑' },
  { code: 'GHS', name: '加纳塞地' },
  { code: 'GIP', name: '直布罗陀镑' },
  { code: 'GMD', name: '冈比亚达拉西' },
  { code: 'GNF', name: '几内亚法郎' },
  { code: 'GTQ', name: '危地马拉格查尔' },
  { code: 'GYD', name: '圭亚那元' },
  { code: 'HNL', name: '洪都拉斯伦皮拉' },
  { code: 'HRK', name: '克罗地亚库纳' },
  { code: 'HTG', name: '海地古德' },
  { code: 'HUF', name: '匈牙利福林' },
  { code: 'IDR', name: '印尼盾' },
  { code: 'ILS', name: '以色列新谢克尔' },
  { code: 'IMP', name: '马恩岛镑' },
  { code: 'INR', name: '印度卢比' },
  { code: 'IQD', name: '伊拉克第纳尔' },
  { code: 'IRR', name: '伊朗里亚尔' },
  { code: 'ISK', name: '冰岛克朗' },
  { code: 'JEP', name: '泽西岛镑' },
  { code: 'JOD', name: '约旦第纳尔' },
  { code: 'KES', name: '肯尼亚先令' },
  { code: 'KGS', name: '吉尔吉斯斯坦索姆' },
  { code: 'KHR', name: '柬埔寨瑞尔' },
  { code: 'KMF', name: '科摩罗法郎' },
  { code: 'KPW', name: '朝鲜元' },
  { code: 'KWD', name: '科威特第纳尔' },
  { code: 'KYD', name: '开曼群岛元' },
  { code: 'KZT', name: '哈萨克斯坦坚戈' },
  { code: 'LAK', name: '老挝基普' },
  { code: 'LBP', name: '黎巴嫩镑' },
  { code: 'LKR', name: '斯里兰卡卢比' },
  { code: 'LRD', name: '利比里亚元' },
  { code: 'LSL', name: '莱索托洛蒂' },
  { code: 'LYD', name: '利比亚第纳尔' },
  { code: 'MAD', name: '摩洛哥迪拉姆' },
  { code: 'MDL', name: '摩尔多瓦列伊' },
  { code: 'MGA', name: '马达加斯加阿里亚里' },
  { code: 'MKD', name: '北马其顿代纳尔' },
  { code: 'MMK', name: '缅甸缅元' },
  { code: 'MNT', name: '蒙古图格里克' },
  { code: 'MOP', name: '澳门元' },
  { code: 'MRU', name: '毛里塔尼亚乌吉亚' },
  { code: 'MUR', name: '毛里求斯卢比' },
  { code: 'MVR', name: '马尔代夫拉菲亚' },
  { code: 'MWK', name: '马拉维克瓦查' },
  { code: 'MXN', name: '墨西哥比索' },
  { code: 'MYR', name: '马来西亚林吉特' },
  { code: 'MZN', name: '莫桑比克梅蒂卡尔' },
  { code: 'NAD', name: '纳米比亚元' },
  { code: 'NGN', name: '尼日利亚奈拉' },
  { code: 'NIO', name: '尼加拉瓜科多巴' },
  { code: 'NOK', name: '挪威克朗' },
  { code: 'NPR', name: '尼泊尔卢比' },
  { code: 'NZD', name: '新西兰元' },
  { code: 'OMR', name: '阿曼里亚尔' },
  { code: 'PAB', name: '巴拿马巴波亚' },
  { code: 'PEN', name: '秘鲁索尔' },
  { code: 'PGK', name: '巴布亚新几内亚基那' },
  { code: 'PHP', name: '菲律宾比索' },
  { code: 'PKR', name: '巴基斯坦卢比' },
  { code: 'PLN', name: '波兰兹罗提' },
  { code: 'PYG', name: '巴拉圭瓜拉尼' },
  { code: 'QAR', name: '卡塔尔里亚尔' },
  { code: 'RON', name: '罗马尼亚列伊' },
  { code: 'RSD', name: '塞尔维亚第纳尔' },
  { code: 'RUB', name: '俄罗斯卢布' },
  { code: 'RWF', name: '卢旺达法郎' },
  { code: 'SAR', name: '沙特里亚尔' },
  { code: 'SBD', name: '所罗门群岛元' },
  { code: 'SCR', name: '塞舌尔卢比' },
  { code: 'SDG', name: '苏丹镑' },
  { code: 'SEK', name: '瑞典克朗' },
  { code: 'SLL', name: '塞拉利昂利昂' },
  { code: 'SOS', name: '索马里先令' },
  { code: 'SRD', name: '苏里南元' },
  { code: 'SYP', name: '叙利亚镑' },
  { code: 'SZL', name: '斯威士兰里兰吉尼' },
  { code: 'THB', name: '泰铢' },
  { code: 'TJS', name: '塔吉克斯坦索莫尼' },
  { code: 'TMT', name: '土库曼斯坦马纳特' },
  { code: 'TND', name: '突尼斯第纳尔' },
  { code: 'TOP', name: '汤加潘加' },
  { code: 'TRY', name: '土耳其里拉' },
  { code: 'TTD', name: '特立尼达和多巴哥元' },
  { code: 'TWD', name: '新台币' },
  { code: 'TZS', name: '坦桑尼亚先令' },
  { code: 'UAH', name: '乌克兰 hryvnia' },
  { code: 'UGX', name: '乌干达先令' },
  { code: 'UYU', name: '乌拉圭比索' },
  { code: 'UZS', name: '乌兹别克斯坦索姆' },
  { code: 'VES', name: '委内瑞拉玻利瓦尔' },
  { code: 'VND', name: '越南盾' },
  { code: 'VUV', name: '瓦努阿图瓦图' },
  { code: 'WST', name: '萨摩亚塔拉' },
  { code: 'XAF', name: '中非法郎' },
  { code: 'XCD', name: '东加勒比元' },
  { code: 'XOF', name: '西非法郎' },
  { code: 'XPF', name: '太平洋法郎' },
  { code: 'YER', name: '也门里亚尔' },
  { code: 'ZAR', name: '南非兰特' },
  { code: 'ZMW', name: '赞比亚克瓦查' }
]

// 获取货币名称
const getCurrencyName = (code: string): string => {
  const currency = allCurrencies.find(c => c.code === code)
  return currency ? currency.name : code
}

// 获取汇率数据
const fetchRateData = async () => {
  try {
    loading.value = true
    error.value = ''
    
    // 发送请求
    const response = await request.get<ExchangeRateResponse>('/v2/exchange-rate',{
      params: {currency: requestParams.value.currency}
    },'https://60s.viki.moe')
    
    if (response.code === 200) {
      rateData.value = response.data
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

// 切换货币
const changeCurrency = (currencyCode: string) => {
  requestParams.value.currency = currencyCode
  isContentLoaded.value = false
  fetchRateData()
}

// 重置到默认状态
const resetToDefault = () => {
  requestParams.value.currency = 'CNY'
  isContentLoaded.value = false
  fetchRateData()
}

// 初始化
onMounted(() => {
  fetchRateData()
})
</script>

<template>
  <div class="exchange-rate-container">
    <!-- 页面头部 -->
    <PageHeader title="当日货币汇率" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner">
          <div class="spinner"></div>
        </div>
        <p>正在加载汇率数据...</p>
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
          @click="fetchRateData"
        >
          重新加载
        </button>
      </div>
      
      <!-- 空数据状态 -->
      <div v-else-if="!rateData" class="empty-state">
        <div class="empty-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
        </div>
        <h3>暂无数据</h3>
        <p>当前没有可用的汇率数据</p>
        <button 
          type="button" 
          class="refresh-button"
          @click="fetchRateData"
        >
          刷新数据
        </button>
      </div>
      
      <!-- 数据展示 -->
      <div 
        v-else 
        class="rate-content"
        :class="{ 'content-loaded': isContentLoaded }"
      >
        <!-- 头部信息 -->
        <div class="rate-header">
          <h2 class="base-currency">
            {{ getCurrencyName(rateData.base_code) }} ({{ rateData.base_code }})
          </h2>
          <div class="rate-meta">
            <div class="meta-item">
              <span class="meta-label">更新时间：</span>
              <span class="meta-value">{{ rateData.updated }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">下次更新：</span>
              <span class="meta-value">{{ rateData.next_updated }}</span>
            </div>
          </div>
        </div>
        
        <!-- 货币选择 -->
        <div class="currency-selector">
          <h3 class="selector-title">选择基准货币</h3>
          <div class="currency-grid">
            <button 
              v-for="currency in commonCurrencies" 
              :key="currency.code"
              class="currency-button"
              :class="{ active: requestParams.currency === currency.code }"
              @click="changeCurrency(currency.code)"
            >
              <span class="currency-code">{{ currency.code }}</span>
              <span class="currency-name">{{ currency.name }}</span>
            </button>
          </div>
        </div>
        
        <!-- 汇率列表 -->
        <div class="rate-list-container">
          <h3 class="list-title">汇率列表</h3>
          <div class="rate-list">
            <div 
              v-for="(rate, index) in rateData.rates" 
              :key="rate.currency"
              class="rate-item"
              :style="{ animationDelay: `${Number(index) * 0.05}s` }"
            >
              <div class="rate-currency">
                <span class="currency-code">{{ rate.currency }}</span>
                <span class="currency-name">{{ getCurrencyName(rate.currency) }}</span>
              </div>
              <div class="rate-value">{{ rate.rate.toFixed(6) }}</div>
            </div>
          </div>
        </div>
        
        <!-- 底部操作 -->
        <div class="rate-footer">
          <button 
            type="button" 
            class="reset-button"
            @click="resetToDefault"
          >
            重置为人民币
          </button>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.exchange-rate-container {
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
  border-top: 4px solid #4CAF50;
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
  background-color: #4CAF50;
  color: white;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.retry-button:hover {
  background-color: #388E3C;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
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
  border-color: #4CAF50;
  color: #4CAF50;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.15);
}

/* 汇率内容 */
.rate-content {
  background-color: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.6s ease;
}

.rate-content.content-loaded {
  opacity: 1;
  transform: translateY(0);
}

/* 汇率头部信息 */
.rate-header {
  margin-bottom: 32px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.base-currency {
  font-size: 24px;
  font-weight: 700;
  color: #323233;
  margin: 0 0 16px;
}

.rate-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.meta-label {
  font-size: 14px;
  color: #646566;
  font-weight: 500;
}

.meta-value {
  font-size: 14px;
  color: #323233;
}

/* 货币选择器 */
.currency-selector {
  margin-bottom: 32px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.selector-title {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
  margin: 0 0 16px;
}

.currency-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 12px;
}

.currency-button {
  padding: 12px;
  border: 2px solid #f0f0f0;
  border-radius: 8px;
  background-color: #f9f9f9;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: left;
}

.currency-button:hover {
  border-color: #e0e0e0;
  background-color: #f5f5f5;
  transform: translateY(-2px);
}

.currency-button.active {
  border-color: #4CAF50;
  background-color: #E8F5E9;
}

.currency-code {
  display: block;
  font-size: 16px;
  font-weight: 600;
  color: #323233;
  margin-bottom: 4px;
}

.currency-name {
  display: block;
  font-size: 12px;
  color: #646566;
}

/* 汇率列表 */
.rate-list-container {
  margin-bottom: 32px;
}

.list-title {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
  margin: 0 0 16px;
}

.rate-list {
  max-height: 400px;
  overflow-y: auto;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
}

.rate-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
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

.rate-item:last-child {
  border-bottom: none;
}

.rate-item:hover {
  background-color: #f9f9f9;
}

.rate-currency {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.rate-value {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
  font-family: 'Courier New', monospace;
}

/* 底部操作 */
.rate-footer {
  padding-top: 20px;
  padding-bottom: 25px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  justify-content: center;
}

.reset-button {
  padding: 12px 24px;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  background-color: white;
  color: #323233;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.reset-button:hover {
  border-color: #4CAF50;
  color: #4CAF50;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.15);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .content-area {
    padding: 16px;
  }
  
  .rate-content {
    padding: 20px;
  }
  
  .base-currency {
    font-size: 20px;
  }
  
  .rate-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .currency-grid {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  }
  
  .rate-list {
    max-height: 300px;
  }
}

@media (max-width: 480px) {
  .content-area {
    padding: 12px;
  }
  
  .rate-content {
    padding: 16px;
  }
  
  .base-currency {
    font-size: 18px;
  }
  
  .currency-grid {
    grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
  }
  
  .currency-button {
    padding: 8px;
  }
  
  .currency-code {
    font-size: 14px;
  }
  
  .currency-name {
    font-size: 11px;
  }
  
  .rate-value {
    font-size: 16px;
  }
}
</style>