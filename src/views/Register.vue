<template>
  <div class="register-container">
    <div class="register-form-wrapper">
      <h1 class="register-title">海龟汤小游</h1>
      <h2 class="register-subtitle">注册</h2>
      
      <van-form @submit="handleRegister">
        <!-- 用户名输入框 -->
        <van-field
          v-model="registerForm.name"
          name="name"
          label="用户名"
          placeholder="请输入用户名"
          :rules="[{ required: true, message: '请输入用户名' }]"
        />
        
        <!-- 邮箱输入框 -->
        <van-field
          v-model="registerForm.email"
          name="email"
          label="邮箱"
          placeholder="请输入邮箱"
          type="email"
          :rules="[{ required: true, message: '请输入邮箱' }, { validator: validateEmail, message: '请输入正确的邮箱格式' }]"
        />
        
        <!-- 密码输入框 -->
        <van-field
          v-model="registerForm.password"
          name="password"
          label="密码"
          placeholder="请输入密码"
          type="password"
          :rules="[{ required: true, message: '请输入密码' }]"
          @click-right-icon="showPassword = !showPassword"
          :right-icon="showPassword ? 'eye-o' : 'closed-eye-o'"
        />
        
        <!-- 注册按钮 -->
        <div style="margin-top: 40px;">
          <van-button type="primary" block @click="handleRegister">
            注册
          </van-button>
        </div>
        
        <!-- 登录链接 -->
        <div class="login-link">
          已有账号？<a href="#" @click.prevent="router.push('/login')">立即登录</a>
        </div>
      </van-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { request } from '../utils/axios';
import type { UserRegisterRequest, BaseResponse } from '../types/auth';

// 路由实例
const router = useRouter();

// 注册表单数据
const registerForm = ref<UserRegisterRequest>({
  name: '',
  email: '',
  password: '',
});

// 组件挂载时清空表单，防止浏览器自动填充
onMounted(() => {
  registerForm.value = {
    name: '',
    email: '',
    password: '',
  };
});

// 密码可见性
const showPassword = ref(false);

// 邮箱验证函数
const validateEmail = (value: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value);
};

// 注册处理函数
const handleRegister = async () => {
  try {
    // 调用注册接口
    const response = await request.post<BaseResponse<any>>('/user/register', registerForm.value);
    
    // 检查响应状态码
    if (response.code === 200) {
      // 显示注册成功提示
      showToast({
        message: '注册成功',
        type: 'success',
        duration: 1500,
      });
      
      // 注册成功后跳转到登录页并传递注册信息
      setTimeout(() => {
        router.push({
          path: '/login',
          query: {
            email: registerForm.value.email,
            password: registerForm.value.password
          }
        });
      }, 1500);
    } else {
      // 显示注册失败提示
      showToast({
        message: response.message || '注册失败',
        type: 'fail',
      });
    }
  } catch (error: any) {
    // 处理请求错误
    showToast({
      message: error.response?.data?.message || '注册失败，请稍后重试',
      type: 'fail',
    });
  }
};
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f5f7fa;
  padding: 20px;
}

.register-form-wrapper {
  width: 100%;
  max-width: 400px;
  background-color: #fff;
  border-radius: 12px;
  padding: 40px 30px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.register-title {
  font-size: 28px;
  font-weight: bold;
  color: #1989fa;
  text-align: center;
  margin-bottom: 10px;
}

.register-subtitle {
  font-size: 18px;
  color: #646566;
  text-align: center;
  margin-bottom: 30px;
}

.login-link {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
  color: #646566;
}

.login-link a {
  color: #1989fa;
  text-decoration: none;
}

.login-link a:hover {
  text-decoration: underline;
}
</style>
