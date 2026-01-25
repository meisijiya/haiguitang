<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { tokenUtils, request } from '../utils/axios'
import type { UserInfo, BaseResponse, TurtleSoupStats, HistoryItem } from '../types/auth'

// 路由实例
const router = useRouter()

// 用户信息
const userInfo = ref<UserInfo | null>(null)

// 加载状态
const loading = ref(true)

// 海龟汤统计数据
const turtleSoupStats = ref<TurtleSoupStats>({
  total: 0,
  winRate: '0%',
  lastPlay: '暂无数据'
})

// 历史记录列表
const historyList = ref<HistoryItem[]>([])

// 历史记录加载状态
const historyLoading = ref(false)

// 统计记录加载状态
const statsLoading = ref(false)

// 缓存过期时间（10分钟）
const CACHE_EXPIRY = 10 * 60 * 1000

// 获取缓存的用户信息
const getCachedUserInfo = (): { data: UserInfo; timestamp: number } | null => {
  const cached = localStorage.getItem('cached_user_info')
  if (cached) {
    try {
      const parsed = JSON.parse(cached)
      return parsed
    } catch (error) {
      console.error('解析缓存用户信息失败:', error)
      return null
    }
  }
  return null
}

// 保存用户信息到缓存
const saveUserInfoToCache = (userData: UserInfo) => {
  const cacheData = {
    data: userData,
    timestamp: Date.now()
  }
  localStorage.setItem('cached_user_info', JSON.stringify(cacheData))
}

// 清除用户信息缓存
const clearUserInfoCache = () => {
  localStorage.removeItem('cached_user_info')
}

// 查询用户信息
const fetchUserInfo = async () => {
  try {
    const response = await request.get<BaseResponse<UserInfo>>('/user/info')
    
    if (response.code === 200) {
      userInfo.value = response.data
      // 保存到缓存
      saveUserInfoToCache(response.data)
    } else {
      showToast({
        message: response.message || '获取用户信息失败',
        type: 'fail',
        duration: 2000
      })
    }
  } catch (error: any) {
    showToast({
      message: error.response?.data?.message || '获取用户信息失败',
      type: 'fail',
      duration: 2000
    })
  } finally {
    loading.value = false
  }
}
// 格式化日期
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN');
};
// 查询统计记录
const fetchTurtleSoupStats = async () => {
  try {
    statsLoading.value = true;
    // 使用API文档中定义的统计记录接口
    const response = await request.get<BaseResponse<any>>('/haiguitang/static')
    
    if (response.code === 200 || response.code === 0) {
      // 解析API返回的数据，根据实际数据结构调整
      const statsData = response.data || {};
      turtleSoupStats.value = {
        total: statsData.totalHaiguitang || 0,
        winRate: statsData.totalWin || '0%',
        lastPlay: formatDate(statsData.lastHaiguitangPlaytime || '') || '暂无数据'
      };
    } else {
      showToast({
        message: response.message || '获取统计记录失败',
        type: 'fail',
        duration: 2000
      });
    }
  } catch (error: any) {
    console.error('获取统计记录失败:', error);
    showToast({
      message: error.response?.data?.message || '获取统计记录失败',
      type: 'fail',
      duration: 2000
    });
    // 使用默认数据
    turtleSoupStats.value = {
      total: 0,
      winRate: '0%',
      lastPlay: '暂无数据'
    };
  } finally {
    statsLoading.value = false;
  }
}

// 类型映射
const typeMap: Record<number, string> = {
  1: '恐怖悬疑',
  2: '日常搞笑',
  3: '都市传说',
  4: '科幻奇幻',
  5: '历史人文',
  6: '脑洞创意'
};

// 状态映射
const statusMap: Record<number, string> = {
  1: '成功',
  2: '失败',
  3: '正在进行'
};

// 格式化日期时间
const formatDateTime = (dateTimeString: string) => {
  const date = new Date(dateTimeString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  
  return {
    date: `${year}-${month}-${day}`,
    time: `${hours}:${minutes}`
  };
};

// 查询历史记录
const fetchTurtleSoupHistory = async () => {
  try {
    historyLoading.value = true;
    // 使用API文档中定义的历史记录接口
    const response = await request.get<BaseResponse<HistoryItem[]>>('/haiguitang/history')
    
    if (response.code === 200 || response.code === 0) {
      // 确保数据是数组
      const rawData = Array.isArray(response.data) ? response.data : [];
      
      // 转换数据结构以适配前端展示
      historyList.value = rawData.map(item => {
        const { date, time } = formatDateTime(item.createTime);
        return {
          ...item,
          typeText: typeMap[item.type] || '未知类型',
          statusText: statusMap[item.status] || '未知状态',
          date,
          time,
          title: item.content || '无标题'
        };
      });
    } else {
      showToast({
        message: response.message || '获取历史记录失败',
        type: 'fail',
        duration: 2000
      });
      historyList.value = [];
    }
  } catch (error: any) {
    console.error('获取历史记录失败:', error);
    showToast({
      message: error.response?.data?.message || '获取历史记录失败',
      type: 'fail',
      duration: 2000
    });
    historyList.value = [];
  } finally {
    historyLoading.value = false
  }
}

// 加载数据
const loadData = async () => {
  loading.value = true
  
  // 检查缓存
  const cached = getCachedUserInfo()
  const now = Date.now()
  
  if (cached && (now - cached.timestamp < CACHE_EXPIRY)) {
    // 使用缓存数据
    userInfo.value = cached.data
    loading.value = false
  } else {
    // 获取新数据
    await fetchUserInfo()
  }
  
  // 加载其他数据
  await fetchTurtleSoupStats()
  await fetchTurtleSoupHistory()
}

// 跳转到用户信息页面
const goToUserInfo = () => {
  router.push('/user-info')
}

// 退出登录
const handleLogout = () => {
  // 清除本地存储的token
  tokenUtils.removeToken()
  // 清除用户信息缓存
  clearUserInfoCache()
  
  // 显示退出登录成功提示
  showToast({
    message: '退出登录成功',
    type: 'success',
    duration: 1500
  })
  
  // 跳转到登录页
  setTimeout(() => {
    router.push('/login')
  }, 1500)
}

// 头像显示逻辑
const avatarUrl = computed(() => {
  if (userInfo.value?.avatar) {
    return userInfo.value.avatar
  }
  // 默认头像
  return 'https://picsum.photos/200/200?random=1'
})

// 页面挂载时加载数据
onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="my-page">
    <!-- 顶部个人信息区域 -->
    <header class="header" @click="goToUserInfo">
      <h1 class="title">我的</h1>
      <div class="avatar-container">
        <img :src="avatarUrl" alt="头像" class="avatar">
      </div>
      <h2 class="subtitle">{{ userInfo?.name || '个人中心' }}</h2>
      <div class="arrow-right">
        <van-icon name="arrow" color="white" size="16px" />
      </div>
    </header>
    
    <!-- 海龟汤记录卡片 -->
    <div class="record-card">
      <div class="record-header">
        <div class="record-badge">记录</div>
        <h3 class="record-title">海龟汤记录</h3>
        <div class="header-right">
          <van-loading v-if="statsLoading" type="spinner" size="16px" color="#1989fa" style="margin-right: 8px;" />
          <van-icon name="arrow" class="refresh-icon" @click="fetchTurtleSoupStats" />
        </div>
      </div>
      <div class="record-stats">
        <div class="stat-item">
          <span class="stat-label">总次数：</span>
          <span class="stat-value">{{ turtleSoupStats.total }}次</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">胜率：</span>
          <span class="stat-value">{{ turtleSoupStats.winRate }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">最近一次：</span>
          <span class="stat-value">{{ turtleSoupStats.lastPlay }}</span>
        </div>
      </div>
    </div>
    
    <!-- 历史记录标题 -->
    <div class="history-title">
      <h3>历史记录</h3>
      <div class="header-right">
        <van-loading v-if="historyLoading" type="spinner" size="16px" color="#1989fa" style="margin-right: 8px;" />
        <van-icon name="arrow" class="refresh-icon" @click="fetchTurtleSoupHistory" />
      </div>
    </div>
    
    <!-- 历史记录列表 -->
    <div class="history-list" v-if="!historyLoading">
      <div v-if="historyList.length === 0" class="empty-history">
        <van-empty description="暂无历史记录" />
      </div>
      <div 
        v-for="item in historyList" 
        :key="item.id"
        class="history-item"
      >
        <div class="history-item-left">
          <div class="history-type">{{ item.typeText }}</div>
          <div class="history-title">{{ item.title }}</div>
          <div class="history-time">
            <span class="date">{{ item.date }}</span>
            <span class="time">{{ item.time }}</span>
          </div>
        </div>
        <div class="history-item-right">
          <div :class="['history-result', item.statusText === '成功' ? 'success' : 'fail']">
            {{ item.statusText }}
          </div>
        </div>
      </div>
    </div>
    
    <!-- 历史记录加载状态 -->
    <div v-else class="history-loading">
      <van-loading type="spinner" size="32px" color="#1989fa" />
      <p style="margin-top: 8px; color: #646566;">加载中...</p>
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
  padding-bottom: 50px; /* 为底部导航栏预留空间 */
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
  position: relative;
  cursor: pointer;
}

.header:active {
  opacity: 0.9;
}

.arrow-right {
  position: absolute;
  top: 20px;
  right: 20px;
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
  justify-content: space-between;
  margin-bottom: 16px;
}

.refresh-icon {
  color: #1989fa;
  font-size: 18px;
  cursor: pointer;
  transform: rotate(180deg);
}

.header-right {
  display: flex;
  align-items: center;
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
  display: flex;
  align-items: center;
  justify-content: space-between;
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

.empty-history {
  background-color: white;
  border-radius: 12px;
  padding: 40px 20px;
  text-align: center;
  margin-bottom: 12px;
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

/* 历史记录加载状态 */
.history-loading {
  padding: 40px 20px;
  text-align: center;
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
