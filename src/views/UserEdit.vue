<template>
  <div class="user-edit-container">
    <div class="user-edit-header">
      <h2>编辑用户信息</h2>
    </div>
    
    <div class="user-edit-form" v-if="!loading">
      <!-- 用户名字段 -->
      <div class="field-container">
        <van-cell-group>
          <van-cell>
            <template #title>
              <span class="field-label">用户名</span>
            </template>
            <template #value>
              <div class="field-value-container">
                <van-field
                  v-if="isEditing"
                  v-model="editForm.name"
                  name="name"
                  placeholder="请输入用户名"
                  type="text"
                  :rules="[{ required: true, message: '请输入用户名' }]"
                  class="editing-field"
                />
                <span v-else class="field-value">{{ editForm.name }}</span>
              </div>
            </template>
          </van-cell>
          
          <!-- 邮箱字段 -->
          <van-cell>
            <template #title>
              <span class="field-label">邮箱</span>
            </template>
            <template #value>
              <div class="field-value-container">
                <van-field
                  v-if="isEditing"
                  v-model="editForm.email"
                  name="email"
                  placeholder="请输入邮箱"
                  type="email"
                  :rules="[{ required: true, message: '请输入邮箱' }, { validator: validateEmail, message: '请输入正确的邮箱格式' }]"
                  class="editing-field"
                />
                <span v-else class="field-value">{{ editForm.email }}</span>
              </div>
            </template>
          </van-cell>
          
          <!-- 头像字段 -->
          <van-cell>
            <template #title>
              <span class="field-label">头像URL</span>
            </template>
            <template #value>
              <div class="field-value-container">
                <van-field
                  v-if="isEditing"
                  v-model="editForm.avatar"
                  name="avatar"
                  placeholder="请输入头像URL（可选）"
                  type="url"
                  class="editing-field"
                />
                <span v-else class="field-value">{{ editForm.avatar || '未设置' }}</span>
              </div>
            </template>
          </van-cell>
        </van-cell-group>
      </div>
      
      <!-- 操作按钮 -->
      <div class="action-buttons">
        <van-button v-if="!isEditing" type="primary" block @click="startEditing">
          修改
        </van-button>
        <div v-else class="edit-action-buttons">
          <van-button type="default" @click="cancelEditing">
            取消
          </van-button>
          <van-button type="primary" @click="handleUpdate">
            保存
          </van-button>
        </div>
      </div>
    </div>
    
    <!-- 加载状态 -->
    <div v-else class="loading-container">
      <van-loading type="spinner" size="40px" color="#1989fa" />
      <p style="margin-top: 10px; color: #646566;">加载中...</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { showToast } from 'vant';
import { request } from '../utils/axios';
import type { UserUpdateRequest, BaseResponse, UserInfo } from '../types/auth';

// 路由实例
const router = useRouter();

// 状态管理
const loading = ref(true);
const isEditing = ref(false); // 是否处于编辑模式
const originalForm = reactive<UserUpdateRequest>({ name: '', email: '', avatar: '' }); // 原始表单数据
const editForm = ref<UserUpdateRequest>({ name: '', email: '', avatar: '' });

// 加载用户信息用于表单初始化
const loadUserInfo = async () => {
  try {
    const response = await request.get<BaseResponse<UserInfo>>('/user/info');
    
    if (response.code === 200) {
      const userData = response.data;
      editForm.value = {
        name: userData.name,
        email: userData.email,
        avatar: userData.avatar || '',
      };
      // 保存原始数据用于比较
      Object.assign(originalForm, editForm.value);
    }
  } catch (error) {
    showToast({
      message: '加载用户信息失败',
      type: 'fail',
    });
    router.back();
  } finally {
    loading.value = false;
  }
};

// 邮箱验证函数
const validateEmail = (value: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value);
};

// 开始编辑
const startEditing = () => {
  isEditing.value = true;
};

// 取消编辑
const cancelEditing = () => {
  // 恢复原始数据
  editForm.value = { ...originalForm };
  isEditing.value = false;
};

// 表单提交处理
const handleUpdate = async () => {
  try {
    // 检查是否有字段发生变化
    const hasChanges = JSON.stringify(editForm.value) !== JSON.stringify(originalForm);
    
    if (!hasChanges) {
      showToast({
        message: '没有修改任何信息',
        type: 'fail',
        duration: 1500,
      });
      return;
    }
    
    // 调用更新用户信息接口
    const response = await request.put<BaseResponse<any>>('/user/updateInfo', editForm.value);
    
    // 检查响应状态码
    if (response.code === 200) {
      // 更新原始数据
      Object.assign(originalForm, editForm.value);
      
      // 显示更新成功提示
      showToast({
        message: '更新成功',
        type: 'success',
        duration: 1500,
      });
      
      // 结束编辑状态
      isEditing.value = false;
    } else {
      // 显示更新失败提示
      showToast({
        message: response.message || '更新失败',
        type: 'fail',
      });
    }
  } catch (error: any) {
    // 处理请求错误
    showToast({
      message: error.response?.data?.message || '更新失败，请稍后重试',
      type: 'fail',
    });
  }
};

// 页面挂载时加载用户信息
onMounted(() => {
  loadUserInfo();
});
</script>

<style scoped>
.user-edit-container {
  padding: 20px;
  min-height: 100vh;
  background-color: #f5f7fa;
}

.user-edit-header {
  margin-bottom: 20px;
}

.user-edit-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
  color: #323233;
}

.user-edit-form {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.field-container {
  margin-bottom: 20px;
}

.field-label {
  font-size: 14px;
  color: #323233;
  font-weight: 500;
}

.field-value-container {
  flex: 1;
  min-width: 0;
}

.field-value {
  font-size: 14px;
  color: #646566;
}

.editing-field {
  margin: 0;
}

.action-buttons {
  margin-top: 30px;
}

.edit-action-buttons {
  display: flex;
  gap: 10px;
}

.loading-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

/* 调整字段样式 */
:deep(.van-cell) {
  padding: 16px 12px;
}

:deep(.van-field__control) {
  text-align: left;
}
</style>
