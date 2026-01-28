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

/**
 * 获取缓存的用户信息
 */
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

/**
 * 保存用户信息到缓存
 */
const saveUserInfoToCache = (userData: UserInfo) => {
  const cacheData = {
    data: userData,
    timestamp: Date.now()
  }
  localStorage.setItem('cached_user_info', JSON.stringify(cacheData))
}

/**
 * 清除用户信息缓存
 */
const clearUserInfoCache = () => {
  localStorage.removeItem('cached_user_info')
}

/**
 * 查询用户信息
 */
const fetchUserInfo = async () => {
  try {
    const response = await request.get<BaseResponse<UserInfo>>('/user/info')
    
    if (response.code === 200) {
      userInfo.value = response.data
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

/**
 * 格式化日期
 */
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN');
};

/**
 * 查询统计记录
 */
const fetchTurtleSoupStats = async () => {
  try {
    statsLoading.value = true;
    const response = await request.get<BaseResponse<any>>('/haiguitang/static')
    
    if (response.code === 200 || response.code === 0) {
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

/**
 * 格式化日期时间
 */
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

/**
 * 查询历史记录
 */
const fetchTurtleSoupHistory = async () => {
  try {
    historyLoading.value = true;
    const response = await request.get<BaseResponse<HistoryItem[]>>('/haiguitang/history')
    
    if (response.code === 200 || response.code === 0) {
      const rawData = Array.isArray(response.data) ? response.data : [];
      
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

/**
 * 加载数据
 */
const loadData = async () => {
  loading.value = true
  
  const cached = getCachedUserInfo()
  const now = Date.now()
  
  if (cached && (now - cached.timestamp < CACHE_EXPIRY)) {
    userInfo.value = cached.data
    loading.value = false
  } else {
    await fetchUserInfo()
  }
  
  await fetchTurtleSoupStats()
  await fetchTurtleSoupHistory()
}

/**
 * 跳转到用户信息页面
 */
const goToUserInfo = () => {
  router.push('/user-info')
}

/**
 * 退出登录
 */
const handleLogout = () => {
  tokenUtils.removeToken()
  clearUserInfoCache()
  
  showToast({
    message: '退出登录成功',
    type: 'success',
    duration: 1500
  })
  
  setTimeout(() => {
    router.push('/login')
  }, 1500)
}

/**
 * 头像显示逻辑
 */
const avatarUrl = computed(() => {
  if (userInfo.value?.avatar) {
    return userInfo.value.avatar
  }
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
      <div class="header-content">
        <div class="header-left">
          <div class="avatar-container">
            <img :src="avatarUrl" alt="头像" class="avatar">
          </div>
          <div class="user-info">
            <h2 class="username">{{ userInfo?.name || '个人中心' }}</h2>
            <p class="user-email">{{ userInfo?.email || '' }}</p>
          </div>
        </div>
        <div class="header-right">
          <van-icon name="arrow" color="white" size="20px" />
        </div>
      </div>
    </header>
    
    <!-- 海龟汤记录卡片 -->
    <div class="record-card">
      <div class="record-header">
        <div class="record-badge">
          <van-icon name="chart-trending-o" size="16px" />
          <span>记录</span>
        </div>
        <div class="header-right">
          <van-loading v-if="statsLoading" type="spinner" size="16px" color="#1989fa" />
          <van-icon 
            v-else
            name="replay" 
            class="refresh-icon" 
            @click="fetchTurtleSoupStats" 
          />
        </div>
      </div>
      <div class="record-stats">
        <div class="stat-item">
          <div class="stat-icon">
            <van-icon name="fire" color="#ff6b6b" size="20px" />
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ turtleSoupStats.total }}</div>
            <div class="stat-label">总次数</div>
          </div>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <div class="stat-icon">
            <div color="#ffd93d" size="20px"> ✌️</div>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ turtleSoupStats.winRate }}</div>
            <div class="stat-label">胜率</div>
          </div>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <div class="stat-icon">
            <van-icon name="clock" color="#6bcb77" size="20px" />
          </div>
          <div class="stat-content">
            <div class="stat-value" >{{ turtleSoupStats.lastPlay }}</div>
            <div class="stat-label">最近一次</div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 历史记录标题 -->
    <div class="history-title">
      <div class="history-badge">
        <van-icon name="notes-o" size="16px" />
        <span>历史记录</span>
      </div>
      <div class="header-right">
        <van-loading v-if="historyLoading" type="spinner" size="16px" color="#1989fa" />
        <van-icon 
          v-else
          name="replay" 
          class="refresh-icon" 
          @click="fetchTurtleSoupHistory" 
        />
      </div>
    </div>
    
    <!-- 历史记录列表 -->
    <div class="history-list" v-if="!historyLoading">
      <div v-if="historyList.length === 0" class="empty-history">
        <van-empty 
          description="暂无历史记录" 
          image="search"
        />
      </div>
      <div 
        v-for="item in historyList" 
        :key="item.id"
        class="history-item"
      >
        <div class="history-item-left">
          <div class="history-type">
            <van-icon name="label-o" size="12px" />
            {{ item.typeText }}
          </div>
          <div class="history-title">{{ item.title }}</div>
          <div class="history-time">
            <van-icon name="clock-o" size="12px" />
            <span>{{ item.date }} {{ item.time }}</span>
          </div>
        </div>
        <div class="history-item-right">
          <div :class="['history-result', item.statusText === '成功' ? 'success' : 'fail']">
            <van-icon :name="item.statusText === '成功' ? 'checked' : 'cross'" size="14px" />
            <span>{{ item.statusText }}</span>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 历史记录加载状态 -->
    <div v-else class="history-loading">
      <van-loading type="spinner" size="32px" color="#1989fa" />
      <p class="loading-text">加载中...</p>
    </div>
    
    <!-- 退出登录按钮 -->
    <div class="logout-container">
      <van-button 
        type="default" 
        @click="handleLogout"
        class="logout-button"
      >
        <van-icon name="sign-out" size="16px" />
        <span>退出登录</span>
      </van-button>
    </div>
  </div>
</template>

<style scoped>
/* 页面容器样式 */
.my-page {
  background: linear-gradient(180deg, #f8f9fa 0%, #e9ecef 100%);
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding-bottom: 80px;
}

/* 顶部个人信息区域 */
.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 32px 20px 40px;
  position: relative;
  cursor: pointer;
  transition: all 0.3s ease;
}

.header:active {
  transform: scale(0.98);
  opacity: 0.95;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
}

.avatar-container {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  flex-shrink: 0;
}

.avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-info {
  flex: 1;
  min-width: 0;
}

.username {
  font-size: 20px;
  font-weight: 600;
  color: white;
  margin: 0 0 4px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-email {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.header-right {
  display: flex;
  align-items: center;
  padding-left: 8px;
}

/* 海龟汤记录卡片 */
.record-card {
  background-color: white;
  margin: -24px 16px 24px;
  border-radius: 20px;
  padding: 24px;
  box-shadow: 0 8px 32px rgba(102, 126, 234, 0.12);
  backdrop-filter: blur(10px);
}

.record-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.record-badge {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 14px;
  font-weight: 500;
  padding: 8px 16px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  gap: 6px;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.refresh-icon {
  color: #667eea;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  padding: 8px;
  border-radius: 50%;
}

.refresh-icon:active {
  transform: rotate(180deg);
  background-color: rgba(102, 126, 234, 0.1);
}

.header-right {
  display: flex;
  align-items: center;
}

.record-stats {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 16px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.stat-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stat-value {
  font-family: 'Courier New', Courier, monospace;
  font-size: 12px;
  font-weight: 700;
  color: #2c3e50;
}

.stat-label {
  font-size: 12px;
  color: #95a5a6;
  font-weight: 500;
}

.stat-divider {
  width: 1px;
  height: 60px;
  background: linear-gradient(180deg, transparent 0%, #e0e0e0 50%, transparent 100%);
}

/* 历史记录标题 */
.history-title {
  padding: 0 16px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.history-badge {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 14px;
  font-weight: 500;
  padding: 8px 16px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  gap: 6px;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

/* 历史记录列表 */
.history-list {
  padding: 0 16px 24px;
}

.empty-history {
  background-color: white;
  border-radius: 16px;
  padding: 48px 20px;
  text-align: center;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
}

.history-item {
  background-color: white;
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.3s ease;
  cursor: pointer;
}

.history-item:active {
  transform: scale(0.98);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.history-item-left {
  flex: 1;
  min-width: 0;
  padding-right: 12px;
}

.history-type {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 12px;
  font-weight: 500;
  padding: 4px 12px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 12px;
}

.history-item .history-title {
  font-family: 'Courier New', Courier, monospace;
  font-size: 15px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 8px;
  /* white-space: nowrap; */
  overflow: hidden;
  text-overflow: ellipsis;
}

.history-time {
  font-family: 'Courier New', Courier, monospace;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #95a5a6;
}

.history-item-right {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.history-result {
  font-size: 13px;
  font-weight: 600;
  padding: 8px 16px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.history-result.success {
  background: linear-gradient(135deg, #6bcb77 0%, #4ade80 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(107, 203, 119, 0.3);
}

.history-result.fail {
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a5a 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
}

/* 历史记录加载状态 */
.history-loading {
  padding: 48px 20px;
  text-align: center;
}

.loading-text {
  margin-top: 16px;
  color: #95a5a6;
  font-size: 14px;
  font-weight: 500;
}

/* 退出登录按钮 */
.logout-container {
  padding: 0 16px 24px;
}

.logout-button {
  width: 100%;
  border-radius: 24px;
  padding: 14px 0;
  font-size: 16px;
  font-weight: 600;
  color: #ff6b6b;
  border: 2px solid #ff6b6b;
  background-color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s ease;
  box-shadow: 0 4px 16px rgba(255, 107, 107, 0.15);
}

.logout-button:active {
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a5a 100%);
  color: white;
  transform: scale(0.98);
}

/* 适配移动端 */
@media (max-width: 480px) {
  .record-card {
    margin: -20px 12px 20px;
    padding: 20px;
  }

  .history-title {
    padding: 0 12px 12px;
  }

  .history-list {
    padding: 0 12px 20px;
  }

  .logout-container {
    padding: 0 12px 20px;
  }

  .stat-value {
    font-size: 18px;
  }

  .stat-icon {
    width: 44px;
    height: 44px;
  }
}
</style>