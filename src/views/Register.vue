<template>
  <div class="register-container">
    <div class="register-form-wrapper">
      <h1 class="register-title">狗蛋空间</h1>
      <h2 class="register-subtitle">注册</h2>
      
      <van-form @submit="handleRegister" ref="formRef">
        <!-- 用户名输入框 -->
        <van-field
          v-model="registerForm.name"
          name="name"
          label="用户名"
          placeholder="请输入用户名"
          :rules="[
            { required: true, message: '请输入用户名' },
            { validator: validateName, message: '用户名长度为2-20个字符' }
          ]"
          clearable
        />
        
        <!-- 邮箱输入框 -->
        <van-field
          v-model="registerForm.email"
          name="email"
          label="邮箱"
          placeholder="请输入邮箱"
          type="email"
          :rules="[
            { required: true, message: '请输入邮箱' },
            { validator: validateEmail, message: '请输入正确的邮箱格式' }
          ]"
          clearable
        />
        
        <!-- 验证码输入框 -->
        <van-field
          v-model="registerForm.verifyCode"
          name="verifyCode"
          label="验证码"
          placeholder="请输入验证码"
          :rules="[
            { required: true, message: '请输入验证码' },
            { validator: validateVerifyCode, message: '验证码为6位数字' }
          ]"
          clearable
        >
          <template #button>
            <van-button
              size="small"
              type="primary"
              :disabled="isSendingCode || countdown > 0"
              :loading="isSendingCode"
              @click="sendVerifyCode"
            >
              {{ countdown > 0 ? `${countdown}秒后重试` : '发送验证码' }}
            </van-button>
          </template>
        </van-field>
        
        <!-- 密码输入框 -->
        <van-field
          v-model="registerForm.password"
          name="password"
          label="密码"
          placeholder="请输入密码"
          type="password"
          :rules="[
            { required: true, message: '请输入密码' },
            { validator: validatePassword, message: '密码长度为6-20个字符' }
          ]"
          clearable
          @click-right-icon="showPassword = !showPassword"
          :right-icon="showPassword ? 'eye-o' : 'closed-eye-o'"
        />
        
        <!-- 确认密码输入框 -->
        <van-field
          v-model="confirmPassword"
          name="confirmPassword"
          label="确认密码"
          placeholder="请再次输入密码"
          type="password"
          :rules="[
            { required: true, message: '请再次输入密码' },
            { validator: validateConfirmPassword, message: '两次输入的密码不一致' }
          ]"
          clearable
          @click-right-icon="showConfirmPassword = !showConfirmPassword"
          :right-icon="showConfirmPassword ? 'eye-o' : 'closed-eye-o'"
        />
        
        <!-- 注册按钮 -->
        <div style="margin-top: 40px;">
          <van-button 
            type="primary" 
            block 
            @click="handleRegister"
            :loading="isRegistering"
            :disabled="isRegistering"
          >
            {{ isRegistering ? '注册中...' : '注册' }}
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
import type { BaseResponse, UserRegisterRequest } from '../types/auth';

// 路由实例
const router = useRouter();

// 表单引用
const formRef = ref();

// 注册表单数据
const registerForm = ref<UserRegisterRequest>({
  name: '',
  email: '',
  password: '',
  verifyCode: '',
});

// 确认密码
const confirmPassword = ref('');

// 组件挂载时清空表单，防止浏览器自动填充
onMounted(() => {
  registerForm.value = {
    name: '',
    email: '',
    password: '',
    verifyCode: '',
  };
  confirmPassword.value = '';
});

// 密码可见性
const showPassword = ref(false);
const showConfirmPassword = ref(false);

// 发送验证码状态
const isSendingCode = ref(false);
const countdown = ref(0);
let countdownTimer: number | null = null;

// 注册状态
const isRegistering = ref(false);

// 用户名验证函数
const validateName = (value: string) => {
  return value.length >= 2 && value.length <= 20;
};

// 邮箱验证函数
const validateEmail = (value: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value);
};

// 验证码验证函数
const validateVerifyCode = (value: string) => {
  const codeRegex = /^[a-zA-Z0-9]{6}$/;
  return codeRegex.test(value);
};

// 密码验证函数
const validatePassword = (value: string) => {
  return value.length >= 6 && value.length <= 20;
};

// 确认密码验证函数
const validateConfirmPassword = (value: string) => {
  return value === registerForm.value.password;
};

/**
 * 发送验证码
 */
const sendVerifyCode = async () => {
  // 验证邮箱格式
  if (!registerForm.value.email) {
    showToast({
      message: '请先输入邮箱',
      type: 'fail',
      duration: 1500,
    });
    return;
  }

  if (!validateEmail(registerForm.value.email)) {
    showToast({
      message: '请输入正确的邮箱格式',
      type: 'fail',
      duration: 1500,
    });
    return;
  }

  try {
    isSendingCode.value = true;

    // 调用发送验证码接口,post请求，参数为邮箱
    const response = await request.get<BaseResponse<any>>('/user/sendVerifyCode', {
      params: {
        email: registerForm.value.email,
      },
    });

    if (response.code === 200) {
      showToast({
        message: '验证码已发送到您的邮箱',
        type: 'success',
        duration: 2000,
      });

      // 开始倒计时
      countdown.value = 60;
      countdownTimer = window.setInterval(() => {
        countdown.value--;
        if (countdown.value <= 0) {
          if (countdownTimer) {
            clearInterval(countdownTimer);
            countdownTimer = null;
          }
        }
      }, 1000);
    } else {
      showToast({
        message: response.message || '发送验证码失败',
        type: 'fail',
        duration: 1500,
      });
    }
  } catch (error: any) {
    console.error('发送验证码失败:', error);
    showToast({
      message: error.response?.data?.message || '发送验证码失败，请稍后重试',
      type: 'fail',
      duration: 1500,
    });
  } finally {
    isSendingCode.value = false;
  }
};

/**
 * 注册处理函数
 */
const handleRegister = async () => {
  // 表单验证
  try {
    await formRef.value?.validate();
  } catch (error) {
    console.log('表单验证失败:', error);
    return;
  }

  // 验证确认密码
  if (registerForm.value.password !== confirmPassword.value) {
    showToast({
      message: '两次输入的密码不一致',
      type: 'fail',
      duration: 1500,
    });
    return;
  }

  try {
    isRegistering.value = true;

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

      // 注册成功后跳转到登录页
      setTimeout(() => {
        router.push({
          path: '/login',
          query: {
            email: registerForm.value.email,
          },
        });
      }, 1500);
    } else {
      // 显示注册失败提示
      showToast({
        message: response.message || '注册失败',
        type: 'fail',
        duration: 1500,
      });
    }
  } catch (error: any) {
    console.error('注册失败:', error);
    // 处理请求错误
    showToast({
      message: error.response?.data?.message || '注册失败，请稍后重试',
      type: 'fail',
      duration: 1500,
    });
  } finally {
    isRegistering.value = false;
  }
};
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.register-form-wrapper {
  width: 100%;
  max-width: 420px;
  background-color: #fff;
  border-radius: 16px;
  padding: 48px 32px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  animation: slideUp 0.5s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.register-title {
  font-size: 32px;
  font-weight: 700;
  color: #667eea;
  text-align: center;
  margin-bottom: 8px;
  letter-spacing: 1px;
}

.register-subtitle {
  font-size: 18px;
  color: #646566;
  text-align: center;
  margin-bottom: 36px;
  font-weight: 500;
}

.login-link {
  text-align: center;
  margin-top: 24px;
  font-size: 14px;
  color: #646566;
}

.login-link a {
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.3s ease;
}

.login-link a:hover {
  color: #764ba2;
  text-decoration: underline;
}

/* 适配移动端 */
@media (max-width: 480px) {
  .register-form-wrapper {
    padding: 32px 24px;
  }

  .register-title {
    font-size: 28px;
  }

  .register-subtitle {
    font-size: 16px;
    margin-bottom: 28px;
  }
}
</style>