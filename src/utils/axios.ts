import axios from 'axios';
import { showToast, showLoadingToast, closeToast } from 'vant';
import router from '../router';
import { TOKEN_KEY } from '../types/auth';

//允许外部传入baseURL
const getBaseURLWithOverride = (overrideBaseURL?: string): string => {
  // 如果提供了覆盖的baseURL，则使用它
  if (overrideBaseURL) {
    console.log('Using override baseURL:', overrideBaseURL);
    return overrideBaseURL;
  }
  
  return  'http://localhost:8080/api'; // 可以替换为getBaseURL()
};
// 创建axios实例
const service = axios.create({
  //baseURL: getBaseURLWithOverride(), // 根据API文档更新基础URL
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 获取本地存储的token
const getToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

// 保存token到本地存储
const setToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

// 清除本地存储的token
const removeToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
};

// 请求拦截器
service.interceptors.request.use(

  (config) => {
    // 显示加载动画
    showLoadingToast({
      message: '加载中...',
      forbidClick: true,
      duration: 0,
    });

    // 从本地存储获取token
    const token = getToken();
    
    // 检查请求是否需要身份验证（排除登录和注册接口）
    const isAuthRequired = !config.url?.includes('/login') && !config.url?.includes('/register')&&!config.url?.includes('/sendVerifyCode');
    
    if (isAuthRequired) {
      if (token) {
        // 如果有token，添加到haiguitang请求头
        config.headers['haiguitang'] = `${token}`;
      } else {
        // 如果没有token，跳转到登录页
        router.replace('/login');
        closeToast();
        showToast({
          message: '请先登录',
          type: 'fail',
        });
        return Promise.reject(new Error('No token found'));
      }
    }

    return config;
  },
  (error) => {
    // 关闭加载动画
    closeToast();
    // 处理请求错误
    showToast({
      message: '请求失败',
      type: 'fail',
    });
    return Promise.reject(error);
  }
);

// 响应拦截器
service.interceptors.response.use(
  (response) => {
    // 关闭加载动画
    closeToast();
    
    // 检查响应数据中的code字段
    const responseData = response.data;
    if (responseData && responseData.code === 402) {
      // 当code=402时，清除token并跳转到登录页
      removeToken();
      router.replace('/login');
      showToast({
        message: '未授权，请重新登录',
        type: 'fail',
      });
    }
    
    // 返回响应数据
    return responseData;
  },
  (error) => {
    // 关闭加载动画
    closeToast();
    
    // 处理响应错误
    let errorMessage = '网络错误，请稍后重试';
    if (error.response) {
      // HTTP状态码错误
      switch (error.response.status) {
        case 400:
          errorMessage = '请求参数错误';
          break;
        case 401:
          errorMessage = '未授权，请重新登录';
          // 清除token并跳转到登录页
          removeToken();
          router.replace('/login');
          break;
        case 403:
          errorMessage = '拒绝访问';
          break;
        case 404:
          errorMessage = '请求地址不存在';
          break;
        case 500:
          errorMessage = '服务器内部错误';
          break;
        default:
          errorMessage = `请求失败，状态码：${error.response.status}`;
      }
    } else if (error.request) {
      // 请求已发送但没有收到响应
      errorMessage = '服务器无响应，请稍后重试';
    }
    
    showToast({
      message: errorMessage,
      type: 'fail',
    });
    
    return Promise.reject(error);
  }
);

// 导出token管理方法
export const tokenUtils = {
  getToken,
  setToken,
  removeToken,
};

// 封装请求方法
export const request = {
  get<T = any>(url: string, config?: any, overrideBaseURL?: string): Promise<T> {
    return service.get(getBaseURLWithOverride(overrideBaseURL) + url, config);
  },
  
  post<T = any>(url: string, data?: any, config?: any, overrideBaseURL?: string): Promise<T> {
    return service.post(getBaseURLWithOverride(overrideBaseURL) + url, data, config);
  },
  
  put<T = any>(url: string, data?: any, config?: any, overrideBaseURL?: string): Promise<T> {
    return service.put(getBaseURLWithOverride(overrideBaseURL) + url, data, config);
  },
};

export default service;