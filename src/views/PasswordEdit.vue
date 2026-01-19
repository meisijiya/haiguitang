<template>
  <div class="password-edit-container">
    <div class="password-edit-header">
      <h2>修改密码</h2>
    </div>
    
    <div class="password-edit-form">
      <van-form @submit="handlePasswordUpdate" @failed="handleFormFailed">
        <!-- 原密码输入框 -->
        <van-field
          v-model="passwordForm.oldPassword"
          name="oldPassword"
          label="原密码"
          placeholder="请输入原密码"
          type="password"
          :rules="[{ required: true, message: '请输入原密码' }]"
          @click-right-icon="toggleOldPasswordVisible"
          :right-icon="showOldPassword ? 'eye-o' : 'closed-eye-o'"
        />
        
        <!-- 新密码输入框 -->
        <van-field
          v-model="passwordForm.newPassword"
          name="newPassword"
          label="新密码"
          placeholder="请输入新密码"
          type="password"
          :rules="[
            { required: true, message: '请输入新密码' },
            { validator: validatePasswordLength, message: '新密码长度不能少于6个字符' }
          ]"
          @click-right-icon="toggleNewPasswordVisible"
          :right-icon="showNewPassword ? 'eye-o' : 'closed-eye-o'"
        />
        
        <!-- 确认密码输入框 -->
        <van-field
          v-model="confirmPassword"
          name="confirmPassword"
          label="确认密码"
          placeholder="请再次输入新密码"
          type="password"
          :rules="[
            { required: true, message: '请确认新密码' },
            { validator: validateConfirmPassword, message: '两次输入的密码不一致' }
          ]"
          @click-right-icon="toggleConfirmPasswordVisible"
          :right-icon="showConfirmPassword ? 'eye-o' : 'closed-eye-o'"
        />
        
        <!-- 表单操作按钮 -->
        <div class="form-actions">
          <van-button type="default" block @click="router.back()">
            取消
          </van-button>
          <van-button type="primary" block @click="handlePasswordUpdate">
            确认修改
          </van-button>
        </div>
      </van-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { request } from '../utils/axios';
import type { UserPasswordUpdateRequest, BaseResponse } from '../types/auth';

// 路由实例
const router = useRouter();

// 表单数据
const passwordForm = ref<UserPasswordUpdateRequest>({
  oldPassword: '',
  newPassword: '',
});
const confirmPassword = ref('');

// 密码可见性控制
const showOldPassword = ref(false);
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);

// 切换密码可见性
const toggleOldPasswordVisible = () => {
  showOldPassword.value = !showOldPassword.value;
};

const toggleNewPasswordVisible = () => {
  showNewPassword.value = !showNewPassword.value;
};

const toggleConfirmPasswordVisible = () => {
  showConfirmPassword.value = !showConfirmPassword.value;
};

// 验证确认密码
const validateConfirmPassword = (val: string) => {
  return val === passwordForm.value.newPassword;
};

// 验证密码长度
const validatePasswordLength = (val: string) => {
  return val.length >= 6;
};

// 表单提交处理
const handlePasswordUpdate = async () => {
  try {
    // 调用更新密码接口
    const response = await request.post<BaseResponse<any>>('/user/updatePassword', passwordForm.value);
    
    // 检查响应状态码
    if (response.code === 0) {
      // 显示更新成功提示
      showToast({
        message: '密码修改成功',
        type: 'success',
        duration: 1500,
      });
      
      // 修改成功后跳转到用户信息页面
      setTimeout(() => {
        router.push('/user-info');
      }, 1500);
    } else {
      // 显示更新失败提示
      showToast({
        message: response.message || '密码修改失败',
        type: 'fail',
      });
    }
  } catch (error: any) {
    // 处理请求错误
    showToast({
      message: error.response?.data?.message || '密码修改失败，请稍后重试',
      type: 'fail',
    });
  }
};

// 表单验证失败处理
const handleFormFailed = () => {
  showToast({
    message: '请检查表单填写是否正确',
    type: 'fail',
  });
};
</script>

<style scoped>
.password-edit-container {
  padding: 20px;
  min-height: 100vh;
  background-color: #f5f7fa;
}

.password-edit-header {
  margin-bottom: 20px;
}

.password-edit-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
  color: #323233;
}

.password-edit-form {
  background-color: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 40px;
}
</style>
