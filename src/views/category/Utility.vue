<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { request } from '../../utils/axios'
import { addBrowseHistory } from '../../utils/browseHistory'
import PageHeader from '../../components/PageHeader.vue'

const router = useRouter()

// 功能项数据类型定义
interface FeatureItem {
  id: number
  title: string
  icon: string
  color: string
  description: string
  apiPath: string
}

// 实用功能类功能列表
const features = ref<FeatureItem[]>([
  {
    id: 1,
    title: '黄金价格',
    icon: '💰',
    color: '#FFD700',
    description: '实时黄金价格查询',
    apiPath: '/v2/gold-price'
  },
  {
    id: 2,
    title: '汽油价格',
    icon: '⛽',
    color: '#8B4513',
    description: '各地汽油价格查询',
    apiPath: '/v2/gas-price'
  },
  {
    id: 3,
    title: '实时天气',
    icon: '🌤️',
    color: '#87CEEB',
    description: '查询实时天气信息',
    apiPath: '/v2/weather/now'
  },
  {
    id: 4,
    title: '天气预报',
    icon: '🌦️',
    color: '#4682B4',
    description: '未来几天天气预报',
    apiPath: '/v2/weather/forecast'
  },
  {
    id: 5,
    title: '摸鱼日报',
    icon: '🐟',
    color: '#20B2AA',
    description: '每日摸鱼精选内容',
    apiPath: '/v2/moyu-daily'
  },
  {
    id: 6,
    title: '歌词搜索',
    icon: '🎵',
    color: '#9370DB',
    description: '搜索歌曲歌词',
    apiPath: '/v2/lyric/search'
  },
  {
    id: 7,
    title: 'Whois 查询',
    icon: '🔍',
    color: '#32CD32',
    description: '域名信息查询',
    apiPath: '/v2/whois'
  },
  {
    id: 8,
    title: '生成二维码',
    icon: '📱',
    color: '#FF6347',
    description: '生成自定义二维码',
    apiPath: '/v2/qrcode/generate'
  },
  {
    id: 9,
    title: '百度百科词条',
    icon: '📚',
    color: '#4682B4',
    description: '查询百度百科词条',
    apiPath: '/v2/baike'
  },
  {
    id: 10,
    title: '在线翻译',
    icon: '🌐',
    color: '#4169E1',
    description: '多语言在线翻译',
    apiPath: '/v2/translate'
  },
  // {
  //   id: 11,
  //   title: '公网 IP 地址',
  //   icon: '🌍',
  //   color: '#2E8B57',
  //   description: '查询本机公网IP',
  //   apiPath: '/v2/ip'
  // },
  // {
  //   id: 12,
  //   title: '链接 OG 信息',
  //   icon: '🔗',
  //   color: '#FF69B4',
  //   description: '获取链接的OG信息',
  //   apiPath: '/v2/og-info'
  // },
  // {
  //   id: 13,
  //   title: '哈希/解压/压缩',
  //   icon: '📦',
  //   color: '#708090',
  //   description: '文件哈希计算与压缩解压',
  //   apiPath: '/v2/hash-compress'
  // },
  {
    id: 14,
    title: '身体健康分析',
    icon: '🏥',
    color: '#32CD32',
    description: '基于身高体重的健康分析',
    apiPath: '/v2/health-analysis'
  },
  // {
  //   id: 15,
  //   title: '密码生成器',
  //   icon: '🔐',
  //   color: '#6A5ACD',
  //   description: '生成安全密码',
  //   apiPath: '/v2/password/generate'
  // },
  // {
  //   id: 16,
  //   title: '密码强度检测',
  //   icon: '🛡️',
  //   color: '#FF6347',
  //   description: '检测密码强度',
  //   apiPath: '/v2/password/check'
  // },
  // {
  //   id: 17,
  //   title: '随机颜色/颜色转换',
  //   icon: '🎨',
  //   color: '#FF69B4',
  //   description: '生成随机颜色或转换颜色格式',
  //   apiPath: '/v2/color'
  // },
  // {
  //   id: 18,
  //   title: '配色方案/色彩搭配',
  //   icon: '🌈',
  //   color: '#9370DB',
  //   description: '生成配色方案',
  //   apiPath: '/v2/color/scheme'
  // },
  // {
  //   id: 19,
  //   title: '农历信息',
  //   icon: '📅',
  //   color: '#DAA520',
  //   description: '查询农历信息',
  //   apiPath: '/v2/lunar'
  // }
])

// 处理功能项点击
const handleFeatureClick = async (feature: FeatureItem) => {
  try {
    showToast({
      message: `正在加载 ${feature.title}...`,
      type: 'loading',
      duration: 1500
    })
    
    // 根据功能ID跳转到对应页面
    switch (feature.id) {
      case 1:
        // 黄金价格
        addBrowseHistory({
          url: '/category/utility/gold-price',
          title: feature.title,
          description: feature.description,
          icon: feature.icon
        });
        router.push('/category/utility/gold-price');
        break;
      case 2:
        // 汽油价格
        addBrowseHistory({
          url: '/category/utility/gas-price',
          title: feature.title,
          description: feature.description,
          icon: feature.icon
        });
        router.push('/category/utility/gas-price');
        break;
      case 3:
        // 实时天气
        addBrowseHistory({
          url: '/category/utility/weather',
          title: feature.title,
          description: feature.description,
          icon: feature.icon
        });
        router.push('/category/utility/weather');
        break;
      case 4:
        // 天气预报
        addBrowseHistory({
          url: '/category/utility/forecast',
          title: feature.title,
          description: feature.description,
          icon: feature.icon
        });
        router.push('/category/utility/forecast');
        break;
      case 5:
        // 摸鱼日报
        addBrowseHistory({
          url: '/category/utility/moyu',
          title: feature.title,
          description: feature.description,
          icon: feature.icon
        });
        router.push('/category/utility/moyu');
        break;
      case 6:
        // 歌词搜索
        addBrowseHistory({
          url: '/category/utility/lyric',
          title: feature.title,
          description: feature.description,
          icon: feature.icon
        });
        router.push('/category/utility/lyric');
        break;
      case 7:
        // Whois查询
        addBrowseHistory({
          url: '/category/utility/whois',
          title: feature.title,
          description: feature.description,
          icon: feature.icon
        });
        router.push('/category/utility/whois');
        break;
      case 8:
        // 生成二维码
        addBrowseHistory({
          url: '/category/utility/qrcode',
          title: feature.title,
          description: feature.description,
          icon: feature.icon
        });
        router.push('/category/utility/qrcode');
        break;
      case 9:
        // 百度百科词条
        addBrowseHistory({
          url: '/category/utility/baike',
          title: feature.title,
          description: feature.description,
          icon: feature.icon
        });
        router.push('/category/utility/baike');
        break;
      case 10:
        // 在线翻译
        addBrowseHistory({
          url: '/category/utility/translate',
          title: feature.title,
          description: feature.description,
          icon: feature.icon
        });
        router.push('/category/utility/translate');
        break;
      case 14:
        // 身体健康分析
        addBrowseHistory({
          url: '/category/utility/health',
          title: feature.title,
          description: feature.description,
          icon: feature.icon
        });
        router.push('/category/utility/health');
        break;
      default:
        // 其他功能：调用API获取数据
        const response = await request.get<any>(feature.apiPath);
        
        // 这里可以根据不同功能的响应格式进行处理
        console.log(`${feature.title} 响应:`, response);
        
        // 显示获取成功提示
        showToast({
          message: `获取 ${feature.title} 成功`,
          type: 'success',
          duration: 1500
        });
    }
  } catch (error) {
    console.error(`获取 ${feature.title} 失败:`, error);
    showToast({
      message: `获取 ${feature.title} 失败，请稍后重试`,
      type: 'fail',
      duration: 1500
    });
  }
}


</script>

<template>
  <div class="utility-container">
    <PageHeader title="实用功能" />
    
    <!-- 功能列表 -->
    <main class="feature-list">
      <div 
        v-for="feature in features" 
        :key="feature.id"
        class="feature-item"
        :style="{ backgroundColor: feature.color + '20' }"
        @click="handleFeatureClick(feature)"
      >
        <div class="feature-icon" :style="{ backgroundColor: feature.color + '30' }">
          {{ feature.icon }}
        </div>
        <div class="feature-info">
          <h3 class="feature-title">{{ feature.title }}</h3>
          <p class="feature-description">{{ feature.description }}</p>
        </div>
        <div class="feature-arrow">
          <van-icon name="arrow" size="16" />
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.utility-container {
  padding-bottom: 60px;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
}

/* 页面标题 */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background-color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  position: sticky;
  top: 0;
  z-index: 10;
}

.back-button {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: #f5f5f5;
  cursor: pointer;
  transition: all 0.3s ease;
}

.back-button:hover {
  background-color: #e0e0e0;
}

.page-header h1 {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
  margin: 0;
}

.placeholder {
  width: 40px;
}

/* 功能列表 */
.feature-list {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 功能项样式 */
.feature-item {
  display: flex;
  align-items: center;
  padding: 16px;
  border-radius: 12px;
  background-color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid #f0f0f0;
}

.feature-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* 功能图标 */
.feature-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  margin-right: 16px;
  flex-shrink: 0;
}

/* 功能信息 */
.feature-info {
  flex: 1;
}

.feature-title {
  font-size: 16px;
  font-weight: 500;
  color: #323233;
  margin: 0 0 4px;
}

.feature-description {
  font-size: 14px;
  color: #646566;
  margin: 0;
  line-height: 1.4;
}

/* 箭头图标 */
.feature-arrow {
  color: #969799;
  margin-left: 8px;
}

/* 适配移动端 */
@media (max-width: 480px) {
  .feature-item {
    padding: 14px;
  }
  
  .feature-title {
    font-size: 15px;
  }
  
  .feature-description {
    font-size: 13px;
  }
  
  .feature-icon {
    width: 48px;
    height: 48px;
    font-size: 24px;
  }
}
</style>