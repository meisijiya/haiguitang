<template>
  <div class="user-info-container">
    <div class="user-info-header">
      <h2>用户信息</h2>
      <van-button type="primary" size="small" @click="router.push('/user-edit')">
        编辑信息
      </van-button>
    </div>
    
    <div class="user-info-content" v-if="!loading">
      <van-cell-group>
        <van-cell title="用户名" :value="userInfo.name" />
        <van-cell title="邮箱" :value="userInfo.email" />
        <van-cell title="注册时间" :value="formatDate(userInfo.createTime)" />
        <van-cell title="登录时间" :value="formatDate(userInfo.loginTime)" />
      </van-cell-group>
      
      <div class="action-buttons">
        <van-button type="default" block @click="router.push('/password-edit')">
          修改密码
        </van-button>
        <van-button type="danger" block @click="handleLogout">
          退出登录
        </van-button>
      </div>
    </div>
    
    <!-- 加载状态 -->
    <div v-else class="loading-container">
      <van-loading type="spinner" size="40px" color="#1989fa" />
      <p style="margin-top: 10px; color: #646566;">加载中...</p>
    </div>
    
    <!-- 加载失败状态 -->
    <div v-if="error" class="error-container">
      <van-empty description="加载失败，请重试" />
      <van-button type="primary" @click="loadUserInfo">
        重新加载
      </van-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { request } from '../utils/axios';
import { tokenUtils } from '../utils/axios';
import type { UserInfo, BaseResponse } from '../types/auth';

// 路由实例
const router = useRouter();

// 状态管理
const userInfo = ref<UserInfo>({
  id: 0,
  name: '',
  email: '',
  avatar: '',
  createTime: '',
  loginTime: '',
});
const loading = ref(true);
const error = ref(false);

// 格式化日期
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN');
};

// 加载用户信息
const loadUserInfo = async () => {
  try {
    loading.value = true;
    error.value = false;
    
    // 调用获取用户信息接口
    const response = await request.get<BaseResponse<UserInfo>>('/user/info');
    
    // 检查响应状态码
    if (response.code === 200) {
      userInfo.value = response.data;
    } else {
      showToast({
        message: response.message || '获取用户信息失败',
        type: 'fail',
      });
      error.value = true;
    }
  } catch (error: any) {
    showToast({
      message: '获取用户信息失败，请重试',
      type: 'fail',
    });
    error.value = true;
  } finally {
    loading.value = false;
  }
};

// 退出登录处理函数
const handleLogout = () => {
  // 清除本地存储的token
  tokenUtils.removeToken();
  
  // 显示退出登录成功提示
  showToast({
    message: '退出登录成功',
    type: 'success',
    duration: 1500,
  });
  
  // 跳转到登录页
  setTimeout(() => {
    router.push('/login');
  }, 1500);
};

// 页面挂载时加载用户信息
onMounted(() => {
  loadUserInfo();
});
</script>

<style scoped>
.user-info-container {
  padding: 20px;
  min-height: 100vh;
  background-color: #f5f7fa;
}

.user-info-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.user-info-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
  color: #323233;
}

.user-info-content {
  background-color: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.action-buttons {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.loading-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.error-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.error-container :deep(.van-button) {
  margin-top: 20px;
}
</style>
