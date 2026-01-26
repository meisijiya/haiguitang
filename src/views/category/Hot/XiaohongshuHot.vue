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
   * 搜索链接
   */
  link: string;
  /**
   * 排名
   */
  rank: number;
  /**
   * 热度值（如 "938w"）
   */
  score: string;
  /**
   * 标题
   */
  title: string;
  /**
   * 热点类型（"热"、"新"、"无"）
   */
  word_type: string;
  /**
   * 工作类型图标 URL
   */
  work_type_icon: string;
  [property: string]: any;
}

// 加载状态
const loading = ref(true)
// 小红书热点数据
const hotData = ref<Datum[]>([])
// 错误信息
const error = ref<string>('')
// 内容加载完成状态（用于动画效果）
const isContentLoaded = ref(false)

/**
 * 获取小红书热点数据
 */
const fetchXiaohongshuHot = async () => {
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
      '/v2/rednote',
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
      error.value = response.message || '获取热点数据失败'
      showToast({
        message: error.value,
        type: 'fail',
        duration: 1500
      })
    }
  } catch (err: any) {
    console.error('获取小红书热点失败:', err)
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
 * 打开热点链接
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

/**
 * 获取热点类型的标签样式
 */
const getWordTypeClass = (wordType: string) => {
  switch (wordType) {
    case '热':
      return 'word-type-hot'
    case '新':
      return 'word-type-new'
    default:
      return 'word-type-none'
  }
}

// 页面加载时获取数据
onMounted(() => {
  fetchXiaohongshuHot()
})

</script>

<template>
  <div class="xiaohongshu-hot-container">
    <!-- 页面标题 -->
    <PageHeader title="小红书热点" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <van-loading type="spinner" color="#FE2C55" />
        <p>正在加载小红书热点...</p>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="error-state">
        <van-icon name="warning" size="48" color="#ff4d4f" />
        <p>{{ error }}</p>
        <van-button type="primary" size="small" @click="fetchXiaohongshuHot">重新加载</van-button>
      </div>
      
      <!-- 数据展示 -->
      <div v-else-if="hotData.length > 0" class="hot-content">
        <!-- 热点列表 -->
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
                  {{ item.rank }}
                </span>
              </div>
              
              <!-- 工作类型图标 -->
              <div v-if="item.work_type_icon" class="work-type-icon">
                <img :src="item.work_type_icon" alt="图标" class="icon-image" />
              </div>
              
              <!-- 热点信息 -->
              <div class="hot-info">
                <div class="hot-title-row">
                  <h3 class="hot-title">{{ item.title }}</h3>
                  <van-tag 
                    v-if="item.word_type && item.word_type !== '无'" 
                    :class="getWordTypeClass(item.word_type)"
                  >
                    {{ item.word_type }}
                  </van-tag>
                </div>
                <div class="hot-meta">
                  <div class="hot-score">
                    <van-icon name="fire-o" color="#FE2C55" size="14" />
                    <span>{{ item.score }}</span>
                  </div>
                </div>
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
.xiaohongshu-hot-container {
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

/* 热点内容 */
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

/* 热点列表 */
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
  border-left-color: #FE2C55;
  background-color: rgba(254, 44, 85, 0.05);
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
  color: #FE2C55;
}

.rank-normal {
  font-size: 16px;
  font-weight: 600;
  color: #969799;
}

/* 工作类型图标 */
.work-type-icon {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  overflow: hidden;
  background-color: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 热点信息 */
.hot-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.hot-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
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

/* 热点类型标签 */
.word-type-hot {
  background-color: rgba(254, 44, 85, 0.1);
  color: #FE2C55;
  border-color: #FE2C55;
}

.word-type-new {
  background-color: rgba(0, 199, 132, 0.1);
  color: #00c784;
  border-color: #00c784;
}

.word-type-none {
  display: none;
}

.hot-meta {
  display: flex;
  align-items: center;
  gap: 16px;
}

.hot-score {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #FE2C55;
  font-weight: 500;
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
  
  .work-type-icon {
    align-self: flex-start;
  }
  
  .hot-info {
    width: 100%;
  }
  
  .hot-actions {
    align-self: flex-end;
    margin-top: 8px;
  }
  
  .hot-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
}
</style>
