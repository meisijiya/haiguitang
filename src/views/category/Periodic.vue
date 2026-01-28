<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { request } from '../../utils/axios'
import { addBrowseHistory } from '../../utils/browseHistory'
import PageHeader from '../../components/PageHeader.vue'

const router = useRouter()

// 功能项数据类型定义
interface FeatureItem {
  id: number
  title: string
  icon: string
  color: string
  description: string
  apiPath: string
}

// 周期资讯类功能列表
const features = ref<FeatureItem[]>([
  {
    id: 1,
    title: '每天 60 秒读懂世界',
    icon: '🌍',
    color: '#FF9800',
    description: '每日资讯摘要，快速了解世界动态',
    apiPath: '/v2/60s'
  },
  {
    id: 2,
    title: 'AI 资讯快报',
    icon: '🤖',
    color: '#9C27B0',
    description: '人工智能领域最新动态',
    apiPath: '/v2/ai-news'
  },
  {
    id: 3,
    title: '必应每日壁纸',
    icon: '🖼️',
    color: '#2196F3',
    description: '每日更新的精美壁纸',
    apiPath: '/v2/bing-wallpaper'
  },
  {
    id: 4,
    title: '当日货币汇率',
    icon: '💱',
    color: '#4CAF50',
    description: '实时货币汇率查询',
    apiPath: '/v2/exchange-rate'
  },
  {
    id: 5,
    title: '历史上的今天',
    icon: '📜',
    color: '#F44336',
    description: '历史事件回顾',
    apiPath: '/v2/history-today'
  },
  {
    id: 6,
    title: 'Epic Games 游戏',
    icon: '🎮',
    color: '#795548',
    description: 'Epic Games 免费游戏信息',
    apiPath: '/v2/epic-games'
  }
])

// 处理功能项点击
const handleFeatureClick = async (feature: FeatureItem) => {
  try {
    showToast({
      message: `正在加载 ${feature.title}...`,
      type: 'loading',
      duration: 1500
    })
    
    // 根据功能ID跳转到对应页面
  switch (feature.id) {
    case 1:
      // 每天 60 秒读懂世界
      // 记录浏览行为
      addBrowseHistory({
        url: '/category/periodic/60s',
        title: feature.title,
        description: feature.description,
        icon: feature.icon
      });
      router.push('/category/periodic/60s');
      break;
    case 2:
      // AI 资讯快报
      addBrowseHistory({
        url: '/category/periodic/ai-news',
        title: feature.title,
        description: feature.description,
        icon: feature.icon
      });
      router.push('/category/periodic/ai-news');
      break;
    case 3:
      // 必应每日壁纸
      addBrowseHistory({
        url: '/category/periodic/bing-wallpaper',
        title: feature.title,
        description: feature.description,
        icon: feature.icon
      });
      router.push('/category/periodic/bing-wallpaper');
      break;
    case 4:
      // 当日货币汇率
      addBrowseHistory({
        url: '/category/periodic/exchange-rate',
        title: feature.title,
        description: feature.description,
        icon: feature.icon
      });
      router.push('/category/periodic/exchange-rate');
      break;
    case 5:
      // 历史上的今天
      addBrowseHistory({
        url: '/category/periodic/history-today',
        title: feature.title,
        description: feature.description,
        icon: feature.icon
      });
      router.push('/category/periodic/history-today');
      break;
    case 6:
      // Epic Games 游戏
      addBrowseHistory({
        url: '/category/periodic/epic-games',
        title: feature.title,
        description: feature.description,
        icon: feature.icon
      });
      router.push('/category/periodic/epic-games');
      break;
    default:
      // 其他功能：调用API获取数据
      const response = await request.get<any>(feature.apiPath, {}, 'https://60s.viki.moe');
      
      // 这里可以根据不同功能的响应格式进行处理
      console.log(`${feature.title} 响应:`, response);
      
      // 显示获取成功提示
      showToast({
        message: `获取 ${feature.title} 成功`,
        type: 'success',
        duration: 1500
      });
  }
  } catch (error) {
    console.error(`获取 ${feature.title} 失败:`, error);
    showToast({
      message: `获取 ${feature.title} 失败，请稍后重试`,
      type: 'fail',
      duration: 1500
    });
  }
}


</script>

<template>
  <div class="periodic-container">
    <PageHeader title="周期资讯类" />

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
.periodic-container {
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
  padding-bottom: 60px;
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