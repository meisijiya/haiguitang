<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { showToast } from 'vant'
import { useRouter } from 'vue-router'
import { getRecentBrowseHistory } from '../utils/browseHistory'
import type { BrowseHistoryItem } from '../utils/browseHistory'

const router = useRouter()

// 最近浏览记录
const recentHistory = ref<BrowseHistoryItem[]>([])
// 滚动加载状态
const isLoading = ref(false)
const hasMore = ref(true)
const currentPage = ref(1)

// 加载最近浏览记录
const loadRecentHistory = () => {
  recentHistory.value = getRecentBrowseHistory()
}

// 处理最近浏览项点击
const handleHistoryItemClick = (item: BrowseHistoryItem) => {
  router.push(item.url)
}

// 滚动事件处理函数
const handleScroll = (event: Event) => {
  const target = event.target as HTMLElement
  const { scrollTop, scrollHeight, clientHeight } = target
  
  // 判断是否滚动到底部（距离底部100px时触发）
  if (scrollHeight - scrollTop - clientHeight < 100 && !isLoading.value && hasMore.value) {
    loadMoreContent()
  }
}

// 加载更多内容
const loadMoreContent = () => {
  if (isLoading.value || !hasMore.value) return
  
  isLoading.value = true
  
  // 模拟异步加载更多内容
  setTimeout(() => {
    // 这里可以添加加载更多数据的逻辑
    // 例如：从API获取更多分类或历史记录
    
    // 模拟：如果没有更多数据了
    if (currentPage.value >= 3) {
      hasMore.value = false
      showToast({
        message: '没有更多内容了',
        type: 'success',
        duration: 1500
      })
    } else {
      currentPage.value++
    }
    
    isLoading.value = false
  }, 500)
}

// 页面加载时加载最近浏览记录
onMounted(() => {
  loadRecentHistory()
  // 添加滚动监听
  window.addEventListener('scroll', handleScroll, true)
})

// 页面卸载时移除滚动监听
onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll, true)
})

// 分类数据类型定义
interface CategoryItem {
  id: number
  title: string
  icon: string
  color: string
  description: string
  type: string
}

// 分类列表数据
const categories = ref<CategoryItem[]>([
  {
    id: 1,
    title: '周期资讯类',
    icon: '📅',
    color: '#FFD700',
    description: '每日资讯、AI快报、必应壁纸等',
    type: 'periodic'
  },
  {
    id: 2,
    title: '实用功能类',
    icon: '🔧',
    color: '#4169E1',
    description: '黄金价格、天气、翻译等实用工具',
    type: 'utility'
  },
  {
    id: 3,
    title: '热门榜单类',
    icon: '🏆',
    color: '#FF6B6B',
    description: '抖音、微博、百度等热搜榜单',
    type: 'hot'
  },
  {
    id: 4,
    title: '消遣娱乐类',
    icon: '🎮',
    color: '#4ECDC4',
    description: '随机歌曲、一言、运势、JavaScript趣味答题等',
    type: 'entertainment'
  }
])

// 处理分类项点击
const handleCategoryClick = (category: CategoryItem) => {
  // 根据分类类型跳转到对应的二级页面
  switch (category.type) {
    case 'periodic':
      router.push('/category/periodic')
      break
    case 'utility':
      router.push('/category/utility')
      break
    case 'hot':
      router.push('/category/hot')
      break
    case 'entertainment':
      router.push('/category/entertainment')
      break
    default:
      showToast({
        message: '当前页面正在开发',
        type: 'success',
        duration: 1500
      })
  }
}
</script>

<template>
  <div class="category-container">
    <!-- 页面标题 -->
    <header class="page-header">
      <h1>功能分类</h1>
      <p class="subtitle">选择你感兴趣的功能类别</p>
    </header>
    
    <!-- 分类列表 -->
    <main class="category-list">
      <div 
        v-for="category in categories" 
        :key="category.id"
        class="category-item"
        :style="{ backgroundColor: category.color + '20' }"
        @click="handleCategoryClick(category)"
      >
        <div class="category-icon" :style="{ backgroundColor: category.color + '30' }">
          {{ category.icon }}
        </div>
        <div class="category-info">
          <h3 class="category-title">{{ category.title }}</h3>
          <p class="category-description">{{ category.description }}</p>
        </div>
        <div class="category-arrow">
          <van-icon name="arrow" size="16" />
        </div>
      </div>
    </main>
    
    <!-- 最近浏览模块 -->
    <div class="recent-browse-section">
      <h2 class="section-title">最近浏览</h2>
      <div class="recent-browse-container">
        <div v-if="recentHistory.length > 0" class="recent-browse-list">
          <div 
            v-for="item in recentHistory" 
            :key="item.id"
            class="recent-browse-item"
            @click="handleHistoryItemClick(item)"
          >
            <div class="recent-item-icon">
              {{ item.icon }}
            </div>
            <div class="recent-item-info">
              <h4 class="recent-item-title">{{ item.title }}</h4>
              <p class="recent-item-description">{{ item.description }}</p>
            </div>
            <div class="recent-item-arrow">
              <van-icon name="arrow" size="16" />
            </div>
          </div>
        </div>
        <div v-else class="no-history">
          <p class="no-history-text">暂无浏览记录</p>
        </div>
      </div>
    </div>
    
    <!-- 加载指示器 -->
    <div v-if="isLoading" class="loading-indicator">
      <van-loading type="spinner" size="20px" color="#1989fa" />
      <span class="loading-text">加载中...</span>
    </div>
    
    <!-- 没有更多内容提示 -->
    <div v-if="!hasMore && !isLoading" class="no-more-text">
      没有更多内容了
    </div>
  </div>
</template>

<style scoped>
.category-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
  padding-bottom: 20px;
}

/* 最近浏览模块 */
.recent-browse-section {
  margin: 0 20px 20px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
  margin: 0 0 16px;
  padding-left: 8px;
  border-left: 4px solid #FF6B6B;
}

.recent-browse-container {
  border: 1px solid #FF0000;
  border-radius: 12px;
  padding: 16px;
  background-color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.recent-browse-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.recent-browse-item {
  display: flex;
  align-items: center;
  padding: 12px;
  border-radius: 8px;
  background-color: #f8f8f8;
  cursor: pointer;
  transition: all 0.3s ease;
}

.recent-browse-item:hover {
  background-color: #f0f0f0;
  transform: translateY(-1px);
}

.recent-item-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background-color: #e8f4f8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  margin-right: 12px;
  flex-shrink: 0;
}

.recent-item-info {
  flex: 1;
}

.recent-item-title {
  font-size: 14px;
  font-weight: 500;
  color: #323233;
  margin: 0 0 4px;
}

.recent-item-description {
  font-size: 12px;
  color: #646566;
  margin: 0;
  line-height: 1.3;
}

.recent-item-arrow {
  color: #969799;
  margin-left: 8px;
}

.no-history {
  text-align: center;
  padding: 24px;
}

.no-history-text {
  font-size: 14px;
  color: #969799;
  margin: 0;
}

/* 加载指示器 */
.loading-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  gap: 8px;
}

.loading-text {
  font-size: 14px;
  color: #969799;
}

/* 没有更多内容提示 */
.no-more-text {
  text-align: center;
  padding: 20px;
  font-size: 14px;
  color: #969799;
}

/* 适配移动端 */
@media (max-width: 480px) {
  .recent-browse-section {
    margin: 0 16px 16px;
  }
  
  .recent-browse-container {
    padding: 12px;
  }
  
  .recent-browse-item {
    padding: 10px;
  }
  
  .recent-item-icon {
    width: 36px;
    height: 36px;
    font-size: 18px;
  }
  
  .recent-item-title {
    font-size: 13px;
  }
  
  .recent-item-description {
    font-size: 11px;
  }
}

/* 页面标题 */
.page-header {
  padding: 20px 20px 20px;
  text-align: center;
  background-color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  position: sticky;
  top: 0;
  z-index: 100;
}

.page-header h1 {
  font-size: 24px;
  font-weight: 600;
  color: #323233;
  margin-bottom: 8px;
}

.page-header .subtitle {
  font-size: 14px;
  color: #646566;
  margin: 0;
}

/* 分类列表 */
.category-list {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 分类项样式 */
.category-item {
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

.category-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* 分类图标 */
.category-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  margin-right: 16px;
  flex-shrink: 0;
}

/* 分类信息 */
.category-info {
  flex: 1;
}

.category-title {
  font-size: 18px;
  font-weight: 500;
  color: #323233;
  margin: 0 0 4px;
}

.category-description {
  font-size: 14px;
  color: #646566;
  margin: 0;
  line-height: 1.4;
}

/* 箭头图标 */
.category-arrow {
  color: #969799;
  margin-left: 8px;
}

/* 适配移动端 */
@media (max-width: 480px) {
  .category-item {
    padding: 14px;
  }
  
  .category-title {
    font-size: 16px;
  }
  
  .category-description {
    font-size: 13px;
  }
}
</style>