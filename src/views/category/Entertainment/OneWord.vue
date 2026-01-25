<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { request } from '../../../utils/axios'
import PageHeader from '../../../components/PageHeader.vue'

const loading = ref(true)
const wordData = ref<any>(null)
const error = ref<string>('')

// 获取一言数据
const fetchOneWord = async () => {
  try {
    loading.value = true
    const response = await request.get<any>('v2/hitokoto',{},'https://60s.viki.moe/')
    
    if (response.code === 200) {
      wordData.value = response.data
    } else {
      error.value = '获取数据失败'
      showToast({
        message: '获取数据失败',
        type: 'fail'
      })
    }
  } catch (err) {
    console.error('获取一言失败:', err)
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
  fetchOneWord()
})
</script>

<template>
  <div class="one-word-container">
    <!-- 页面标题 -->
    <PageHeader title="一言" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <van-loading type="spinner" color="#1989fa" />
        <p>正在加载一言...</p>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="error-state">
        <van-icon name="warning" size="48" color="#ff4d4f" />
        <p>{{ error }}</p>
        <van-button type="primary" size="small" @click="fetchOneWord">重新加载</van-button>
      </div>
      
      <!-- 数据展示 -->
      <div v-else-if="wordData" class="word-content">
        <div class="word-title">狗蛋一言</div>
        <div v-if="wordData.hitokoto" class="word-hitokoto">{{ wordData.hitokoto }}</div>
        <div class="word-actions">
          <van-button type="primary" size="large" @click="fetchOneWord">
            换一句
          </van-button>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.one-word-container {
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

/* 一言内容 */
.word-content {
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

/* 一言标题 */
.word-title {
  font-size: 24px;
  font-weight: 600;
  color: #323233;
  margin: 0;
}

/* 一言文本 */
.word-hitokoto {
  font-size: 20px;
  line-height: 1.6;
  color: #323233;
  text-align: center;
  font-style: italic;
}

/* 一言作者 */
.word-author{
  font-size: 16px;
  color: #646566;
  text-align: right;
  width: 100%;
}

/* 一言操作 */
.word-actions {
  width: 100%;
  max-width: 200px;
}

/* 适配移动端 */
@media (max-width: 480px) {
  .content-area {
    padding: 16px;
  }
  
  .word-content {
    padding: 24px;
  }
  
  .word-text {
    font-size: 18px;
  }
  
  .word-author {
    font-size: 14px;
  }
}
</style>