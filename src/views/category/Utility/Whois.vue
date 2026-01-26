<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { request } from '../../../utils/axios'
import PageHeader from '../../../components/PageHeader.vue'

// 定义请求参数类型
export interface ApifoxModel {
  domain: string;
  /**
   * 编码方式，支持 text/json/markdown
   */
  encoding?: string;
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
  created: string;
  created_at: number;
  dnssec: string;
  domain: string;
  duration: number;
  duration_desc: string;
  expires: string;
  expires_at: number;
  nameservers: string[];
  punycode_domain: string;
  registrant: Registrant;
  registrar: string;
  status: string[];
  unicode_domain: string;
  updated: string;
  updated_at: number;
  [property: string]: any;
}

export interface Registrant {
  country: string;
  email: string;
  name: string;
  organization: string;
  [property: string]: any;
}

// 加载状态
const loading = ref(false)
// whois数据
const whoisData = ref<Data | null>(null)
// 错误信息
const error = ref<string>('')
// 内容加载完成状态（用于动画效果）
const isContentLoaded = ref(false)
// 域名输入
const domainInput = ref('')
// 常用域名列表
const commonDomains = [
  'example.com', 'google.com', 'baidu.com', 'github.com', 'twitter.com',
  'facebook.com', 'instagram.com', 'youtube.com', 'qq.com', 'weixin.com'
]

/**
 * 查询域名信息
 */
const queryWhois = async () => {
  if (!domainInput.value.trim()) {
    showToast({
      message: '请输入域名',
      type: 'fail',
      duration: 1500
    })
    return
  }

  try {
    loading.value = true
    error.value = ''
    isContentLoaded.value = false
    
    // 构建请求参数
    const params = {
      domain: domainInput.value.trim(),
      encoding: 'json'
    }
    
    // 发送请求
    const response = await request.get<ResponseModel>(
      '/v2/whois',
      { params },
      'https://60s.viki.moe'
    )
    
    if (response.code === 200) {
      whoisData.value = response.data
      // 延迟设置内容加载完成状态，以显示动画效果
      setTimeout(() => {
        isContentLoaded.value = true
      }, 100)
    } else {
      error.value = response.message || '获取域名信息失败'
      showToast({
        message: error.value,
        type: 'fail',
        duration: 1500
      })
    }
  } catch (err: any) {
    console.error('查询域名信息失败:', err)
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
 * 选择常用域名
 */
const selectCommonDomain = (domain: string) => {
  domainInput.value = domain
  queryWhois()
}

/**
 * 打开原文链接
 */
const openSourceLink = () => {
  window.open('https://60s.viki.moe', '_blank')
}

// 页面加载时初始化
onMounted(() => {
  // 初始状态无需加载数据
})

</script>

<template>
  <div class="whois-container">
    <!-- 页面标题 -->
    <PageHeader title="域名信息查询" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 搜索区域 -->
      <div class="search-section">
        <van-field
          v-model="domainInput"
          placeholder="请输入域名 (例如: example.com)"
          clearable
          @keyup.enter="queryWhois"
        />
        <van-button type="primary" size="small" @click="queryWhois" :loading="loading">
          查询
        </van-button>
      </div>
      
      <!-- 常用域名 -->
      <div class="common-domains-section">
        <h3 class="section-subtitle">常用域名</h3>
        <div class="common-domains">
          <van-tag 
            v-for="domain in commonDomains" 
            :key="domain"
            @click="selectCommonDomain(domain)"
            class="domain-tag"
          >
            {{ domain }}
          </van-tag>
        </div>
      </div>
      
      <!-- 错误状态 -->
      <div v-if="error" class="error-state">
        <van-icon name="warning" size="48" color="#ff4d4f" />
        <p>{{ error }}</p>
        <van-button type="primary" size="small" @click="queryWhois">重新查询</van-button>
      </div>
      
      <!-- 数据展示 -->
      <div v-else-if="whoisData" class="whois-content">
        <!-- 域名基本信息 -->
        <div class="section domain-info-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">域名信息</h2>
          <div class="domain-info">
            <div class="info-grid">
              <div class="info-item">
                <span class="label">域名</span>
                <span class="value">{{ whoisData.domain }}</span>
              </div>
              <div class="info-item">
                <span class="label">Unicode域名</span>
                <span class="value">{{ whoisData.unicode_domain }}</span>
              </div>
              <div class="info-item">
                <span class="label">Punycode域名</span>
                <span class="value">{{ whoisData.punycode_domain }}</span>
              </div>
              <div class="info-item">
                <span class="label">注册商</span>
                <span class="value">{{ whoisData.registrar }}</span>
              </div>
              <div class="info-item">
                <span class="label">DNSSEC</span>
                <span class="value">{{ whoisData.dnssec }}</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 时间信息 -->
        <div class="section time-info-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">时间信息</h2>
          <div class="time-info">
            <div class="info-grid">
              <div class="info-item">
                <span class="label">创建时间</span>
                <span class="value">{{ whoisData.created }}</span>
              </div>
              <div class="info-item">
                <span class="label">更新时间</span>
                <span class="value">{{ whoisData.updated }}</span>
              </div>
              <div class="info-item">
                <span class="label">过期时间</span>
                <span class="value">{{ whoisData.expires }}</span>
              </div>
              <div class="info-item">
                <span class="label">剩余天数</span>
                <span class="value">{{ whoisData.duration }} 天</span>
              </div>
              <div class="info-item">
                <span class="label">剩余时间</span>
                <span class="value">{{ whoisData.duration_desc }}</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 注册人信息 -->
        <div class="section registrant-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">注册人信息</h2>
          <div class="registrant-info">
            <div class="info-grid">
              <div class="info-item">
                <span class="label">名称</span>
                <span class="value">{{ whoisData.registrant.name }}</span>
              </div>
              <div class="info-item">
                <span class="label">组织</span>
                <span class="value">{{ whoisData.registrant.organization }}</span>
              </div>
              <div class="info-item">
                <span class="label">邮箱</span>
                <span class="value">{{ whoisData.registrant.email }}</span>
              </div>
              <div class="info-item">
                <span class="label">国家</span>
                <span class="value">{{ whoisData.registrant.country }}</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 域名服务器 -->
        <div class="section nameservers-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">域名服务器</h2>
          <div class="nameservers">
            <van-tag 
              v-for="(ns, index) in whoisData.nameservers" 
              :key="index"
              class="nameserver-tag"
            >
              {{ ns }}
            </van-tag>
          </div>
        </div>
        
        <!-- 域名状态 -->
        <div class="section status-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">域名状态</h2>
          <div class="status-list">
            <van-tag 
              v-for="(status, index) in whoisData.status" 
              :key="index"
              class="status-tag"
              :color="index === 0 ? '#1989fa' : '#52c41a'"
            >
              {{ status }}
            </van-tag>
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
.whois-container {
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

/* 常用域名区域 */
.common-domains-section {
  margin-bottom: 24px;
}

.section-subtitle {
  font-size: 14px;
  font-weight: 600;
  color: #646566;
  margin: 0 0 12px 0;
}

.common-domains {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.domain-tag {
  cursor: pointer;
  transition: all 0.3s ease;
}

.domain-tag:hover {
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 错误状态 */
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 40vh;
  gap: 16px;
  text-align: center;
  background-color: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.error-state p {
  font-size: 14px;
  color: #646566;
  margin: 0;
}

/* whois内容 */
.whois-content {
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

/* 信息网格 */
.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 12px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  background-color: #f8f8f8;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.info-item:hover {
  background-color: #f0f0f0;
  transform: translateY(-2px);
}

.info-item .label {
  font-size: 12px;
  color: #969799;
  font-weight: 500;
}

.info-item .value {
  font-size: 14px;
  color: #323233;
  font-weight: 500;
  word-break: break-all;
}

/* 域名服务器 */
.nameservers {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.nameserver-tag {
  margin: 4px 0;
}

/* 域名状态 */
.status-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.status-tag {
  margin: 4px 0;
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
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .common-domains {
    justify-content: center;
  }
  
  .search-section {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-section .van-button {
    margin-top: 8px;
  }
}
</style>