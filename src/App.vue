<script setup lang="ts">
import CustomNavBar from './components/CustomNavBar.vue'
</script>

<template>
  <div class="app-container">
    <!-- 顶部导航栏 -->
    <CustomNavBar />
    
    <!-- 路由出口 -->
    <div class="router-view-container">
      <router-view />
    </div>
  </div>
</template>

<style scoped>
.app-container {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
}

/* 路由出口样式 */
.router-view-container {
  flex: 1;
  overflow-y: auto;
  padding-top: 50px; /* 为顶部导航栏留出空间 */
}
</style>

<style>
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background-color: #f5f5f5;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* 适配移动端 */
html, body {
  height: 100%;
  overflow-x: hidden;
}

/* 路由过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
