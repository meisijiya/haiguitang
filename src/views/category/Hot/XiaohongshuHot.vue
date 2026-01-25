<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { request } from '../../../utils/axios'
import PageHeader from '../../../components/PageHeader.vue'

const loading = ref(true)
const xiaohongshuData = ref<any[]>([])
const error = ref<string>('')

// 获取小红书热点数据
const fetchXiaohongshuHot = async () => {
  try {
    loading.value = true
    error.value = ''
    
    const response = await request.get<any>('/v2/hot/xiaohongshu')
    
    if (response.code === 200) {
      xiaohongshuData.value = response.data
    } else {
      error.value = '获取数据失败'
      showToast({
        message: '获取数据失败',
        type: 'fail'
      })
    }
  } catch (err) {
    console.error('获取小红书热点失败:', err)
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
        <van-loading type="spinner" color="#1989fa" />
        <p>正在加载小红书热点...</p>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="error-state">
        <van-icon name="warning" size="48" color="#ff4d4f" />
        <p>{{ error }}</p>
        <van-button type="primary" size="small" @click="fetchXiaohongshuHot">重新加载</van-button>
      </div>
      
      <!-- 数据展示 -->
      <div v-else-if="xiaohongshuData.length > 0" class="hot-list">
        <div 
          v-for="(item, index) in xiaohongshuData" 
          :key="index" 
          class="hot-item"
        >
          <div class="hot-rank">{{ index + 1 }}</div>
          <div class="hot-content">
            <div class="hot-title">{{ item.title }}</div>
            <div class="hot-stats">
              <span class="stat-item">{{ item.likes }} 赞</span>
              <span class="stat-item">{{ item.comments }} 评论</span>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 空数据状态 -->
      <div v-else class="empty-state">
        <van-icon name="info-o" size="48" color="#999" />
        <p>暂无热点数据</p>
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

/* 空数据状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 60vh;
  gap: 16px;
  text-align: center;
}

.empty-state p {
  font-size: 14px;
  color: #646566;
  margin: 0;
}

/* 热点列表 */
.hot-list {
  background-color: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

/* 热点项 */
.hot-item {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  transition: all 0.3s ease;
}

.hot-item:last-child {
  border-bottom: none;
}

.hot-item:hover {
  background-color: #f9f9f9;
}

/* 排名 */
.hot-rank {
  width: 24px;
  height: 24px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  margin-right: 16px;
  flex-shrink: 0;
  background-color: #FE2C55;
  color: white;
}

/* 热点内容 */
.hot-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.hot-title {
  font-size: 16px;
  font-weight: 500;
  color: #323233;
  line-height: 1.4;
}

.hot-stats {
  display: flex;
  gap: 16px;
}

.stat-item {
  font-size: 12px;
  color: #969799;
}

/* 适配移动端 */
@media (max-width: 480px) {
  .content-area {
    padding: 16px;
  }
  
  .hot-item {
    padding: 14px 16px;
  }
  
  .hot-title {
    font-size: 15px;
  }
}
</style>