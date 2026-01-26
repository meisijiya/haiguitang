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
  [property: string]: any;
}

// 定义响应数据类型
export interface ResponseModel {
  code: number;
  data: Datum[];
  message: string;
  [property: string]: any;
}

export interface Datum {
  /**
   * 详情链接（哔哩哔哩搜索）
   */
  link: string;
  /**
   * 标题
   */
  title: string;
  [property: string]: any;
}

// 加载状态
const loading = ref(true)
// 哔哩哔哩热搜数据
const hotData = ref<Datum[]>([])
// 错误信息
const error = ref<string>('')
// 内容加载完成状态（用于动画效果）
const isContentLoaded = ref(false)

/**
 * 获取哔哩哔哩热搜数据
 */
const fetchBilibiliHot = async () => {
  try {
    loading.value = true
    error.value = ''
    isContentLoaded.value = false
    
    // 构建请求参数
    const params = {
      encoding: 'json'
    }
    
    // 发送请求
    const response = await request.get<ResponseModel>(
      '/v2/bili',
      { params },
      'https://60s.viki.moe'
    )
    
    if (response.code === 200) {
      hotData.value = response.data
      // 延迟设置内容加载完成状态，以显示动画效果
      setTimeout(() => {
        isContentLoaded.value = true
      }, 100)
    } else {
      error.value = response.message || '获取热搜数据失败'
      showToast({
        message: error.value,
        type: 'fail',
        duration: 1500
      })
    }
  } catch (err: any) {
    console.error('获取哔哩哔哩热搜失败:', err)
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
 * 打开热搜链接
 */
const openHotLink = (link: string) => {
  window.open(link, '_blank')
}

/**
 * 打开原文链接
 */
const openSourceLink = () => {
  window.open('https://60s.viki.moe', '_blank')
}

// 页面加载时获取数据
onMounted(() => {
  fetchBilibiliHot()
})

</script>

<template>
  <div class="bilibili-hot-container">
    <!-- 页面标题 -->
    <PageHeader title="哔哩哔哩热搜" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <van-loading type="spinner" color="#FB7299" />
        <p>正在加载哔哩哔哩热搜...</p>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="error-state">
        <van-icon name="warning" size="48" color="#ff4d4f" />
        <p>{{ error }}</p>
        <van-button type="primary" size="small" @click="fetchBilibiliHot">重新加载</van-button>
      </div>
      
      <!-- 数据展示 -->
      <div v-else-if="hotData.length > 0" class="hot-content">
        <!-- 热搜列表 -->
        <div class="section hot-list-section" :class="{ 'fade-in': isContentLoaded }">
          <div class="hot-list">
            <div 
              v-for="(item, index) in hotData" 
              :key="index"
              class="hot-item"
              :class="{
                'top-3': index < 3,
                'fade-in': isContentLoaded
              }"
              :style="{ animationDelay: `${index * 0.1}s` }"
              @click="openHotLink(item.link)"
            >
              <!-- 排名 -->
              <div class="hot-rank">
                <span :class="{
                  'rank-top': index < 3,
                  'rank-normal': index >= 3
                }">
                  {{ index + 1 }}
                </span>
              </div>
              
              <!-- 哔哩哔哩图标 -->
              <div class="bilibili-icon">
                <svg viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
                  <path d="M784.533333 213.333333h-68.266666v68.266667h68.266666V213.333333z m-341.333333 0h-68.266667v68.266667h68.266667V213.333333z m341.333333 170.666667H238.933333c-37.546667 0-68.266667 30.72-68.266666 68.266667v341.333333c0 37.546667 30.72 68.266667 68.266666 68.266667h546.133334c37.546667 0 68.266667-30.72 68.266666-68.266667V452.266667c0-37.546667-30.72-68.266667-68.266666-68.266667z m-341.333333 256c0 18.773333-15.36 34.133333-34.133333 34.133333s-34.133333-15.36-34.133334-34.133333v-68.266667c0-18.773333 15.36-34.133333 34.133334-34.133333s34.133333 15.36 34.133333 34.133333v68.266667z m170.666666 0c0 18.773333-15.36 34.133333-34.133333 34.133333s-34.133333-15.36-34.133333-34.133333v-68.266667c0-18.773333 15.36-34.133333 34.133333-34.133333s34.133333 15.36 34.133333 34.133333v68.266667z" fill="#FB7299"></path>
                </svg>
              </div>
              
              <!-- 热搜信息 -->
              <div class="hot-info">
                <h3 class="hot-title">{{ item.title }}</h3>
              </div>
              
              <!-- 操作按钮 -->
              <div class="hot-actions">
                <van-icon name="arrow" size="16" color="#969799" />
              </div>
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
.bilibili-hot-container {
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

/* 热搜内容 */
.hot-content {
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

/* 热搜列表 */
.hot-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.hot-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background-color: #f8f8f8;
  border-radius: 12px;
  transition: all 0.3s ease;
  border-left: 4px solid transparent;
  opacity: 0;
  transform: translateY(20px);
  animation: fadeInUp 0.6s ease forwards;
  cursor: pointer;
}

@keyframes fadeInUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.hot-item:hover {
  background-color: #f0f0f0;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.hot-item.top-3 {
  border-left-color: #FB7299;
  background-color: rgba(251, 114, 153, 0.05);
}

/* 排名 */
.hot-rank {
  flex-shrink: 0;
  width: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rank-top {
  font-size: 18px;
  font-weight: 700;
  color: #FB7299;
}

.rank-normal {
  font-size: 16px;
  font-weight: 600;
  color: #969799;
}

/* 哔哩哔哩图标 */
.bilibili-icon {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bilibili-icon svg {
  width: 100%;
  height: 100%;
}

/* 热搜信息 */
.hot-info {
  flex: 1;
  display: flex;
  align-items: center;
}

.hot-title {
  font-size: 16px;
  font-weight: 600;
  color: #323233;
  margin: 0;
  line-height: 1.4;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 操作按钮 */
.hot-actions {
  flex-shrink: 0;
  color: #969799;
}

/* 原文跳转 */
.source-link {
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
  
  .hot-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .hot-rank {
    align-self: flex-start;
  }
  
  .bilibili-icon {
    align-self: flex-start;
  }
  
  .hot-info {
    width: 100%;
  }
  
  .hot-actions {
    align-self: flex-end;
    margin-top: 8px;
  }
}
</style>
