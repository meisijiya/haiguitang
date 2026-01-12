import axios from 'axios';
import { showToast, showLoadingToast, closeToast } from 'vant';

// 创建axios实例
const service = axios.create({
  baseURL: 'http://42.193.183.187:5678',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
service.interceptors.request.use(
  (config) => {
    // 显示加载动画
    showLoadingToast({
      message: '加载中...',
      forbidClick: true,
      duration: 0,
    });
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
    
    // 直接返回响应数据
    return response.data;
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

// 封装请求方法
export const request = {
  get<T = any>(url: string, config?: any): Promise<T> {
    return service.get(url, config);
  },
  
  post<T = any>(url: string, data?: any, config?: any): Promise<T> {
    return service.post(url, data, config);
  },
};

export default service;