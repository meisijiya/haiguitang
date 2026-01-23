<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { request } from '../../utils/axios'

const router = useRouter()

// 功能项数据类型定义
interface FeatureItem {
  id: number
  title: string
  icon: string
  color: string
  description: string
  apiPath?: string
  routePath?: string
}

// 消遣娱乐类功能列表
const features = ref<FeatureItem[]>([
  {
    id: 1,
    title: 'JavaScript趣味答题',
    icon: '📝',
    color: '#9D81BA',
    description: '测试你的JavaScript知识',
    routePath: '/category/quiz'
  },
  {
    id: 2,
    title: '随机歌曲',
    icon: '🎵',
    color: '#FF69B4',
    description: '随机推荐歌曲',
    apiPath: '/v2/random-music'
  },
  {
    id: 3,
    title: '一言',
    icon: '💬',
    color: '#4682B4',
    description: '随机语录',
    apiPath: '/v2/one'
  },
  {
    id: 4,
    title: '运势',
    icon: '🌟',
    color: '#FFD700',
    description: '每日运势查询',
    apiPath: '/v2/fortune'
  }
])

// 处理功能项点击
const handleFeatureClick = async (feature: FeatureItem) => {
  if (feature.routePath) {
    // 如果有路由路径，跳转到对应页面
    router.push(feature.routePath)
  } else if (feature.apiPath) {
    try {
      showToast({
        message: `正在加载 ${feature.title}...`,
        type: 'loading',
        duration: 1500
      })
      
      // 调用API获取数据
      const response = await request.get<any>(feature.apiPath)
      
      // 这里可以根据不同功能的响应格式进行处理
      console.log(`${feature.title} 响应:`, response)
      
      // 显示获取成功提示
      showToast({
        message: `获取 ${feature.title} 成功`,
        type: 'success',
        duration: 1500
      })
      
      // 这里可以根据需要跳转到详情页面或在当前页面显示数据
    } catch (error) {
      console.error(`获取 ${feature.title} 失败:`, error)
      showToast({
        message: `获取 ${feature.title} 失败，请稍后重试`,
        type: 'fail',
        duration: 1500
      })
    }
  }
}

// 返回上一页
const goBack = () => {
  router.back()
}
</script>

<template>
  <div class="entertainment-container">
    <!-- 页面标题 -->
    <header class="page-header">
      <div class="back-button" @click="goBack">
        <van-icon name="arrow-left" size="20" />
      </div>
      <h1>消遣娱乐类</h1>
      <div class="placeholder"></div>
    </header>
    
    <!-- 功能列表 -->
    <main class="feature-list">
      <div 
        v-for="feature in features" 
        :key="feature.id"
        class="feature-item"
        :style="{ backgroundColor: feature.color + '20' }"
        @click="handleFeatureClick(feature)"
      >
        <div class="feature-icon" :style="{ backgroundColor: feature.color + '30' }">
          {{ feature.icon }}
        </div>
        <div class="feature-info">
          <h3 class="feature-title">{{ feature.title }}</h3>
          <p class="feature-description">{{ feature.description }}</p>
        </div>
        <div class="feature-arrow">
          <van-icon name="arrow" size="16" />
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.entertainment-container {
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

/* 功能列表 */
.feature-list {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 功能项样式 */
.feature-item {
  display: flex;
  align-items: center;
  padding: 16px;
  border-radius: 12px;
  background-color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid #f0f0f0;
}

.feature-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* 功能图标 */
.feature-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  margin-right: 16px;
  flex-shrink: 0;
}

/* 功能信息 */
.feature-info {
  flex: 1;
}

.feature-title {
  font-size: 16px;
  font-weight: 500;
  color: #323233;
  margin: 0 0 4px;
}

.feature-description {
  font-size: 14px;
  color: #646566;
  margin: 0;
  line-height: 1.4;
}

/* 箭头图标 */
.feature-arrow {
  color: #969799;
  margin-left: 8px;
}

/* 适配移动端 */
@media (max-width: 480px) {
  .feature-item {
    padding: 14px;
  }
  
  .feature-title {
    font-size: 15px;
  }
  
  .feature-description {
    font-size: 13px;
  }
  
  .feature-icon {
    width: 48px;
    height: 48px;
    font-size: 24px;
  }
}
</style>