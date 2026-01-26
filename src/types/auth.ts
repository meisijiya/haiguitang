// 用户注册请求接口
export interface UserRegisterRequest {
  name: string;
  email: string;
  password: string;
  verifyCode: string;
}

// 用户登录请求接口
export interface UserLoginRequest {
  email: string;
  password: string;
}

// 用户信息更新请求接口
export interface UserUpdateRequest {
  name: string;
  email: string;
  avatar?: string;
}

// 用户密码更新请求接口
export interface UserPasswordUpdateRequest {
  oldPassword: string;
  newPassword: string;
}

// 基础响应接口
export interface BaseResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

// 用户信息响应接口
export interface UserInfo {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  createTime: string;
  loginTime: string;
}

// 海龟汤统计数据接口
export interface TurtleSoupStats {
  total: number;
  winRate: string;
  lastPlay: string;
}

// 历史记录项接口
export interface HistoryItem {
  id: string;
  userId: string;
  type: number;
  status: number;
  content: string;
  createTime: string;
  // 前端展示需要的字段
  typeText?: string;
  statusText?: string;
  date?: string;
  time?: string;
  title?: string;
}

// Token存储键名
export const TOKEN_KEY = 'haiguitang_token';
