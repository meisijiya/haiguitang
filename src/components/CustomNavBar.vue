<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const active = ref(route.name as string || 'turtle-soup')

// 计算是否显示导航栏（登录和注册页面不显示）
const isNavBarVisible = computed(() => {
  const hiddenPaths = ['/login', '/register']
  return !hiddenPaths.includes(route.path)
})

// 监听路由变化，更新active状态
onMounted(() => {
  router.afterEach((to) => {
    active.value = to.name as string || 'turtle-soup'
  })
})
</script>

<template>
  <div class="top-tabbar" v-if="isNavBarVisible">
    <van-tabbar v-model="active" route>
      <van-tabbar-item name="turtle-soup" icon="chat-o" to="/turtle-soup">
        海龟汤
      </van-tabbar-item>
      <van-tabbar-item name="category" icon="apps-o" to="/category">
        分类
      </van-tabbar-item>
      <van-tabbar-item name="MyPage" icon="user-o" to="/my">
        我的
      </van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<style scoped>
.top-tabbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background-color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 覆盖vant默认样式，确保显示在顶部 */
/* :deep(.van-tabbar) {
  position: relative;
  top: 0;
  bottom: auto;
  height: 50px;
} */
</style>