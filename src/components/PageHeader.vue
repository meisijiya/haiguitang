<script setup lang="ts">
import { useRouter } from 'vue-router'

/**
 * 页面头部组件属性
 */
defineProps({
  /**
   * 页面标题
   */
  title: {
    type: String,
    required: true
  },
  /**
   * 是否显示返回按钮
   */
  showBack: {
    type: Boolean,
    default: true
  }
})

const router = useRouter()

/**
 * 返回上一页
 */
const goBack = () => {
  router.back()
}
</script>

<template>
  <header class="page-header">
    <!-- 返回按钮 -->
    <div v-if="showBack" class="back-button" @click="goBack">
      <!-- <van-icon name="arrow-left" size="20" /> -->
       🔙
    </div>
    <div v-else class="placeholder"></div>
    
    <!-- 页面标题 -->
    <h1>{{ title }}</h1>
    
    <!-- 占位符，用于布局 -->
    <div class="placeholder"></div>
  </header>
</template>

<style scoped>
/* 页面头部样式 */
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

/* 返回按钮样式 */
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

/* 页面标题样式 */
.page-header h1 {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
  margin: 0;
  flex: 1;
  text-align: center;
}

/* 占位符样式，用于布局 */
.placeholder {
  width: 40px;
}

/* 适配移动端 */
@media (max-width: 480px) {
  .page-header {
    padding: 14px 16px;
  }
  
  .page-header h1 {
    font-size: 16px;
  }
  
  .back-button {
    width: 36px;
    height: 36px;
  }
  
  .placeholder {
    width: 36px;
  }
}
</style>