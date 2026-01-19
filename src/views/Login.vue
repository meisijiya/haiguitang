<template>
  <div class="login-container">
    <div class="login-form-wrapper">
      <h1 class="login-title">狗蛋空间</h1>
      <h2 class="login-subtitle">登录</h2>
      
      <van-form @submit="handleLogin">
        <!-- 邮箱输入框 -->
        <van-field
          v-model="loginForm.email"
          name="email"
          label="邮箱"
          placeholder="请输入邮箱"
          type="email"
          :rules="[{ required: true, message: '请输入邮箱' }, { validator: validateEmail, message: '请输入正确的邮箱格式' }]"
        />
        
        <!-- 密码输入框 -->
        <van-field
          v-model="loginForm.password"
          name="password"
          label="密码"
          placeholder="请输入密码"
          type="password"
          :rules="[{ required: true, message: '请输入密码' }]"
          @click-right-icon="showPassword = !showPassword"
          :right-icon="showPassword ? 'eye-o' : 'closed-eye-o'"
        />
        
        <!-- 登录按钮 -->
        <div style="margin-top: 40px;">
          <van-button type="primary" block @click="handleLogin">
            登录
          </van-button>
        </div>
        
        <!-- 注册链接 -->
        <div class="register-link">
          还没有账号？<a href="#" @click.prevent="router.push('/register')">立即注册</a>
        </div>
      </van-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { showToast } from 'vant';
import { request } from '../utils/axios';
import { tokenUtils } from '../utils/axios';
import type { UserLoginRequest, BaseResponse } from '../types/auth';

// 路由实例
const router = useRouter();
const route = useRoute();

// 登录表单数据
const loginForm = ref<UserLoginRequest>({
  email: '',
  password: '',
});

// 组件挂载时检查是否有路由参数
onMounted(() => {
  // 先清空表单，防止浏览器自动填充
  loginForm.value = {
    email: '',
    password: '',
  };
  
  // 获取路由参数
  const email = route.query.email as string;
  const password = route.query.password as string;
  
  // 如果有参数，自动填充到表单
  if (email) {
    loginForm.value.email = email;
  }
  if (password) {
    loginForm.value.password = password;
  }
});

// 密码可见性
const showPassword = ref(false);

// 邮箱验证函数
const validateEmail = (value: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value);
};

// 登录处理函数
const handleLogin = async () => {
  try {
    // 调用登录接口
    const response = await request.post<BaseResponse<any>>('/user/login', loginForm.value);
    
    // 检查响应状态码
    if (response.code === 200) {
      // 保存token到本地存储
      tokenUtils.setToken(response.data.token);
      
      // 显示登录成功提示
      showToast({
        message: '登录成功',
        type: 'success',
        duration: 1500,
      });
      
      // 登录成功后跳转到首页
      setTimeout(() => {
        router.push('/');
      }, 1500);
    } else {
      // 显示登录失败提示
      showToast({
        message: response.message || '登录失败',
        type: 'fail',
      });
    }
  } catch (error: any) {
    // 处理请求错误
    showToast({
      message: error.response?.data?.message || '登录失败，请稍后重试',
      type: 'fail',
    });
  }
};
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f5f7fa;
  padding: 20px;
}

.login-form-wrapper {
  width: 100%;
  max-width: 400px;
  background-color: #fff;
  border-radius: 12px;
  padding: 40px 30px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.login-title {
  font-size: 28px;
  font-weight: bold;
  color: #1989fa;
  text-align: center;
  margin-bottom: 10px;
}

.login-subtitle {
  font-size: 18px;
  color: #646566;
  text-align: center;
  margin-bottom: 30px;
}

.register-link {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
  color: #646566;
}

.register-link a {
  color: #1989fa;
  text-decoration: none;
}

.register-link a:hover {
  text-decoration: underline;
}
</style>
