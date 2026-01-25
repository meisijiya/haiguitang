<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { request } from '../../../utils/axios'
import PageHeader from '../../../components/PageHeader.vue'

const loading = ref(true)
const fortuneData = ref<any>(null)
const error = ref<string>('')

// 获取运势数据
const fetchFortune = async () => {
  try {
    loading.value = true
    const response = await request.get<any>('/luck', {}, 'https://60s.viki.moe/v2')
    
    if (response.code === 200) {
      fortuneData.value = response.data
    } else {
      error.value = '获取运势失败'
      showToast({
        message: response?.message || '获取运势失败',
        type: 'fail'
      })
    }
  } catch (err) {
    console.error('获取运势失败:', err)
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
  fetchFortune()
})
</script>

<template>
  <div class="fortune-container">
    <!-- 页面标题 -->
    <PageHeader title="每日运势" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <van-loading type="spinner" color="#1989fa" />
        <p>正在获取您的运势...</p>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="error-state">
        <van-icon name="warning" size="48" color="#ff4d4f" />
        <p>{{ error }}</p>
        <van-button type="primary" size="small" @click="fetchFortune">重新获取</van-button>
      </div>
      
      <!-- 运势数据展示 -->
      <div v-else-if="fortuneData" class="fortune-content">
        <div class="fortune-header">
          <h2>今日运势</h2>
          <div class="fortune-rank" :class="{ 
            'good': fortuneData.luck_rank > 0, 
            'bad': fortuneData.luck_rank < 0, 
            'neutral': fortuneData.luck_rank === 0 
          }">
            {{ fortuneData.luck_desc }} ({{ fortuneData.luck_rank >= 0 ? '+' : '' }}{{ fortuneData.luck_rank }})
          </div>
        </div>
        
        <div class="fortune-tip">
          <h3>提升建议</h3>
          <p>{{ fortuneData.luck_tip }}</p>
        </div>
        
        <div class="fortune-actions">
          <van-button type="primary" size="large" @click="fetchFortune">
            重新测算
          </van-button>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.fortune-container {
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
  display: flex;
  flex-direction: column;
  justify-content: center;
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

/* 运势内容 */
.fortune-content {
  background-color: white;
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32px;
  max-width: 600px;
  margin: 0 auto;
}

/* 运势头部 */
.fortune-header {
  width: 100%;
  text-align: center;
}

.fortune-header h2 {
  font-size: 24px;
  font-weight: 700;
  color: #323233;
  margin: 0 0 16px 0;
}

/* 运势等级 */
.fortune-rank {
  font-size: 20px;
  font-weight: 600;
  padding: 12px 24px;
  border-radius: 24px;
  display: inline-block;
}

.fortune-rank.good {
  background-color: #f0f9eb;
  color: #67c23a;
}

.fortune-rank.bad {
  background-color: #fef0f0;
  color: #f56c6c;
}

.fortune-rank.neutral {
  background-color: #f4f4f5;
  color: #909399;
}

/* 运势提示 */
.fortune-tip {
  width: 100%;
  text-align: center;
  background-color: #f5f7fa;
  border-radius: 12px;
  padding: 24px;
}

.fortune-tip h3 {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
  margin: 0 0 12px 0;
}

.fortune-tip p {
  font-size: 16px;
  color: #606266;
  line-height: 1.6;
  margin: 0;
}

/* 运势操作 */
.fortune-actions {
  width: 100%;
  max-width: 200px;
}

/* 适配移动端 */
@media (max-width: 480px) {
  .content-area {
    padding: 16px;
  }
  
  .fortune-content {
    padding: 24px;
  }
  
  .fortune-header h2 {
    font-size: 20px;
  }
  
  .fortune-rank {
    font-size: 18px;
  }
  
  .fortune-tip h3 {
    font-size: 16px;
  }
  
  .fortune-tip p {
    font-size: 14px;
  }
}
</style>