<script setup lang="ts">
import { ref } from 'vue'
import { showToast } from 'vant'

// 历史记录数据类型定义
interface HistoryItem {
  id: number
  type: string
  title: string
  date: string
  time: string
  result: string
}

// 用户数据
const userData = ref({
  name: '个人中心',
  avatar: 'https://picsum.photos/200/200',
  turtleSoup: {
    total: 12,
    winRate: '85%',
    lastPlay: '今天 15:30'
  }
})

// 历史记录列表
const historyList = ref<HistoryItem[]>([
  {
    id: 1,
    type: '海龟汤',
    title: '恐怖悬疑',
    date: '2026-01-14',
    time: '15:30',
    result: '成功'
  },
  {
    id: 2,
    type: '海龟汤',
    title: '日常搞笑',
    date: '2026-01-14',
    time: '14:20',
    result: '成功'
  },
  {
    id: 3,
    type: 'JavaScript趣味答题',
    title: '变量作用域',
    date: '2026-01-14',
    time: '13:10',
    result: '失败'
  },
  {
    id: 4,
    type: '海龟汤',
    title: '科幻奇幻',
    date: '2026-01-13',
    time: '16:45',
    result: '成功'
  },
  {
    id: 5,
    type: '海龟汤',
    title: '都市传说',
    date: '2026-01-13',
    time: '15:20',
    result: '成功'
  },
  {
    id: 6,
    type: 'JavaScript趣味答题',
    title: '闭包概念',
    date: '2026-01-13',
    time: '14:15',
    result: '成功'
  },
  {
    id: 7,
    type: '海龟汤',
    title: '历史人文',
    date: '2026-01-12',
    time: '16:30',
    result: '失败'
  },
  {
    id: 8,
    type: '海龟汤',
    title: '脑洞创意',
    date: '2026-01-12',
    time: '15:10',
    result: '成功'
  },
  {
    id: 9,
    type: 'JavaScript趣味答题',
    title: '原型链',
    date: '2026-01-12',
    time: '14:00',
    result: '成功'
  },
  {
    id: 10,
    type: '海龟汤',
    title: '恐怖悬疑',
    date: '2026-01-11',
    time: '16:45',
    result: '成功'
  },
  {
    id: 11,
    type: '海龟汤',
    title: '日常搞笑',
    date: '2026-01-11',
    time: '15:20',
    result: '成功'
  },
  {
    id: 12,
    type: 'JavaScript趣味答题',
    title: '事件循环',
    date: '2026-01-11',
    time: '14:10',
    result: '失败'
  },
  {
    id: 13,
    type: '海龟汤',
    title: '科幻奇幻',
    date: '2026-01-10',
    time: '16:30',
    result: '成功'
  },
  {
    id: 14,
    type: '海龟汤',
    title: '都市传说',
    date: '2026-01-10',
    time: '15:15',
    result: '失败'
  },
  {
    id: 15,
    type: 'JavaScript趣味答题',
    title: 'Promise',
    date: '2026-01-10',
    time: '14:05',
    result: '成功'
  },
  {
    id: 16,
    type: '海龟汤',
    title: '历史人文',
    date: '2026-01-09',
    time: '16:40',
    result: '成功'
  },
  {
    id: 17,
    type: '海龟汤',
    title: '脑洞创意',
    date: '2026-01-09',
    time: '15:25',
    result: '成功'
  },
  {
    id: 18,
    type: 'JavaScript趣味答题',
    title: 'Async/Await',
    date: '2026-01-09',
    time: '14:15',
    result: '成功'
  },
  {
    id: 19,
    type: '海龟汤',
    title: '恐怖悬疑',
    date: '2026-01-08',
    time: '16:50',
    result: '成功'
  },
  {
    id: 20,
    type: '海龟汤',
    title: '日常搞笑',
    date: '2026-01-08',
    time: '15:30',
    result: '失败'
  }
])

// 退出登录
const handleLogout = () => {
  showToast({
    message: '退出登录成功',
    type: 'success',
    duration: 1500
  })
}
</script>

<template>
  <div class="my-page">
    <!-- 顶部个人信息区域 -->
    <header class="header">
      <h1 class="title">我的</h1>
      <div class="avatar-container">
        <img :src="userData.avatar" alt="头像" class="avatar">
      </div>
      <h2 class="subtitle">{{ userData.name }}</h2>
    </header>
    
    <!-- 海龟汤记录卡片 -->
    <div class="record-card">
      <div class="record-header">
        <div class="record-badge">记录</div>
        <h3 class="record-title">海龟汤记录</h3>
      </div>
      <div class="record-stats">
        <div class="stat-item">
          <span class="stat-label">总次数：</span>
          <span class="stat-value">{{ userData.turtleSoup.total }}次</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">胜率：</span>
          <span class="stat-value">{{ userData.turtleSoup.winRate }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">最近一次：</span>
          <span class="stat-value">{{ userData.turtleSoup.lastPlay }}</span>
        </div>
      </div>
    </div>
    
    <!-- 历史记录标题 -->
    <div class="history-title">
      <h3>历史记录</h3>
    </div>
    
    <!-- 历史记录列表 -->
    <div class="history-list">
      <div 
        v-for="item in historyList" 
        :key="item.id"
        class="history-item"
      >
        <div class="history-item-left">
          <div class="history-type">{{ item.type }}</div>
          <div class="history-title">{{ item.title }}</div>
          <div class="history-time">
            <span class="date">{{ item.date }}</span>
            <span class="time">{{ item.time }}</span>
          </div>
        </div>
        <div class="history-item-right">
          <div :class="['history-result', item.result === '成功' ? 'success' : 'fail']">
            {{ item.result }}
          </div>
        </div>
      </div>
    </div>
    
    <!-- 退出登录按钮 -->
    <div class="logout-container">
      <van-button 
        type="default" 
        @click="handleLogout"
        class="logout-button"
      >
        退出登录
      </van-button>
    </div>
  </div>
</template>

<style scoped>
/* 页面容器样式 */
.my-page {
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
  min-height: 100%;
}

/* 顶部个人信息区域 */
.header {
  background: linear-gradient(135deg, #4169E1 0%, #87CEEB 100%);
  padding: 80px 20px 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: white;
  text-align: center;
}

.header .title {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 20px;
}

.avatar-container {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  margin-bottom: 12px;
}

.avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.header .subtitle {
  font-size: 18px;
  font-weight: 500;
}

/* 海龟汤记录卡片 */
.record-card {
  background-color: white;
  margin: -20px 20px 20px;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.record-header {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.record-badge {
  background-color: #67c23a;
  color: white;
  font-size: 12px;
  padding: 4px 12px;
  border-radius: 12px;
  margin-right: 12px;
  font-weight: 500;
}

.record-title {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
  margin: 0;
}

.record-stats {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.stat-item:last-child {
  border-bottom: none;
}

.stat-label {
  font-size: 14px;
  color: #646566;
}

.stat-value {
  font-size: 16px;
  font-weight: 600;
  color: #323233;
}

/* 历史记录标题 */
.history-title {
  padding: 0 20px 12px;
}

.history-title h3 {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
  margin: 0;
}

/* 历史记录列表 */
.history-list {
  padding: 0 20px 20px;
}

.history-item {
  background-color: white;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.history-item-left {
  flex: 1;
}

.history-type {
  background-color: #ecf5ff;
  color: #1989fa;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 8px;
  display: inline-block;
  margin-bottom: 8px;
}

.history-item .history-title {
  font-size: 16px;
  font-weight: 500;
  color: #323233;
  margin-bottom: 8px;
}

.history-time {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #969799;
}

.history-item-right {
  display: flex;
  align-items: center;
}

.history-result {
  font-size: 14px;
  font-weight: 500;
  padding: 4px 12px;
  border-radius: 12px;
}

.history-result.success {
  background-color: #f0f9eb;
  color: #67c23a;
}

.history-result.fail {
  background-color: #fef0f0;
  color: #f56c6c;
}

/* 退出登录按钮 */
.logout-container {
  padding: 20px;
}

.logout-button {
  width: 100%;
  border-radius: 24px;
  padding: 12px 0;
  font-size: 16px;
  color: #f56c6c;
  border-color: #f56c6c;
  background-color: white;
}

.logout-button:active {
  background-color: #fef0f0;
}
</style>