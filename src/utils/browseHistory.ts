/**
 * 浏览记录管理工具
 * 用于记录和管理用户的功能浏览历史
 */

// 浏览记录项接口
export interface BrowseHistoryItem {
  id: string;           // 唯一标识
  url: string;          // 功能URL地址
  title: string;        // 功能名称
  description: string;   // 功能描述
  icon: string;          // 功能图标
  timestamp: number;     // 浏览时间戳
}

// 本地存储键名
const STORAGE_KEY = 'browse_history';
// 最大存储记录数
const MAX_HISTORY_ITEMS = 10;

/**
 * 获取浏览记录
 * @returns 浏览记录数组，按时间倒序排列
 */
export const getBrowseHistory = (): BrowseHistoryItem[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const history = JSON.parse(stored) as BrowseHistoryItem[];
      // 按时间倒序排列
      return history.sort((a, b) => b.timestamp - a.timestamp);
    }
  } catch (error) {
    console.error('获取浏览记录失败:', error);
  }
  return [];
};

/**
 * 添加浏览记录
 * @param item 浏览记录项
 */
export const addBrowseHistory = (item: Omit<BrowseHistoryItem, 'id' | 'timestamp'>): void => {
  try {
    // 获取现有记录
    const history = getBrowseHistory();
    
    // 生成唯一ID
    const newItem: BrowseHistoryItem = {
      ...item,
      id: Date.now().toString(),
      timestamp: Date.now()
    };
    
    // 移除已存在的相同URL记录（避免重复）
    const filteredHistory = history.filter(h => h.url !== item.url);
    
    // 添加新记录到开头
    const updatedHistory = [newItem, ...filteredHistory];
    
    // 限制记录数量
    const limitedHistory = updatedHistory.slice(0, MAX_HISTORY_ITEMS);
    
    // 保存到本地存储
    localStorage.setItem(STORAGE_KEY, JSON.stringify(limitedHistory));
  } catch (error) {
    console.error('添加浏览记录失败:', error);
  }
};

/**
 * 清除浏览记录
 */
export const clearBrowseHistory = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('清除浏览记录失败:', error);
  }
};

/**
 * 获取最近的浏览记录
 * @param limit 限制数量，默认3条
 * @returns 最近的浏览记录数组
 */
export const getRecentBrowseHistory = (limit: number = 3): BrowseHistoryItem[] => {
  const history = getBrowseHistory();
  return history.slice(0, limit);
};
