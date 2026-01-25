<script setup lang="ts">
import { ref } from 'vue'
import { showToast } from 'vant'
import { useRouter } from 'vue-router'

const router = useRouter()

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
  </div>
</template>

<style scoped>
.category-container {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
}

/* 页面标题 */
.page-header {
  padding: 20px 20px 20px;
  text-align: center;
  background-color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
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
  flex: 1;
  overflow-y: auto;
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