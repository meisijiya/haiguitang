<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const active = ref(route.name as string || 'turtle-soup')

// 监听路由变化，更新active状态
onMounted(() => {
  router.afterEach((to) => {
    active.value = to.name as string || 'turtle-soup'
  })
})
</script>

<template>
  <div class="app-container">
    <!-- 路由出口 -->
    <router-view />
    
    <!-- 底部导航栏 -->
    <van-tabbar v-model="active" route>
      <van-tabbar-item name="turtle-soup" icon="chat-o" to="/turtle-soup">
        海龟汤
      </van-tabbar-item>
      <van-tabbar-item name="quiz" icon="question-o" to="/quiz">
        趣味答题
      </van-tabbar-item>
    </van-tabbar>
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
