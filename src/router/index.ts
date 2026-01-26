import { createRouter, createWebHistory } from 'vue-router';
import { TOKEN_KEY } from '../types/auth';

// 定义路由组件
// 注意：这里使用动态导入，实现路由懒加载
const TurtleSoup = () => import('../views/TurtleSoup.vue');
const Quiz = () => import('../views/category/Entertainment/JavaScriptQuiz.vue');
const Category = () => import('../views/Category.vue');
const Periodic = () => import('../views/category/Periodic.vue');
const SixtySeconds = () => import('../views/category/Periodic/60s.vue');
const AiNews = () => import('../views/category/Periodic/AiNews.vue');
const BingWallpaper = () => import('../views/category/Periodic/BingWallpaper.vue');
const ExchangeRate = () => import('../views/category/Periodic/ExchangeRate.vue');
const HistoryToday = () => import('../views/category/Periodic/HistoryToday.vue');
const EpicGames = () => import('../views/category/Periodic/EpicGames.vue');
const Utility = () => import('../views/category/Utility.vue');
const GoldPrice = () => import('../views/category/Utility/GoldPrice.vue');
const GasPrice = () => import('../views/category/Utility/GasPrice.vue');
const Weather = () => import('../views/category/Utility/Weather.vue');
const Forecast = () => import('../views/category/Utility/Forecast.vue');
const Moyu = () => import('../views/category/Utility/Moyu.vue');
const Lyric = () => import('../views/category/Utility/Lyric.vue');
const Hot = () => import('../views/category/Hot.vue');
const Whois = () => import('../views/category/Utility/Whois.vue');
const Qrcode = () => import('../views/category/Utility/Qrcode.vue');
const Baike = () => import('../views/category/Utility/Baike.vue');
const Translate = () => import('../views/category/Utility/Translate.vue');
const DouyinHot = () => import('../views/category/Hot/DouyinHot.vue');
const XiaohongshuHot = () => import('../views/category/Hot/XiaohongshuHot.vue');
const BilibiliHot = () => import('../views/category/Hot/BilibiliHot.vue');
const QuarkHot = () => import('../views/category/Hot/QuarkHot.vue');
const Health = () => import('../views/category/Utility/Health.vue');
const Entertainment = () => import('../views/category/Entertainment.vue');
const RandomMusic = () => import('../views/category/Entertainment/RandomMusic.vue');
const OneWord = () => import('../views/category/Entertainment/OneWord.vue');
const Fortune = () => import('../views/category/Entertainment/Fortune.vue');
const MyPage = () => import('../views/MyPage.vue');
const Login = () => import('../views/Login.vue');
const Register = () => import('../views/Register.vue');
const UserInfo = () => import('../views/UserInfo.vue');
const UserEdit = () => import('../views/UserEdit.vue');
const PasswordEdit = () => import('../views/PasswordEdit.vue');
const Error = () => import('../views/error.vue');

// 路由配置
const routes = [
  {
    path: '/',
    redirect: '/turtle-soup',
  },
  {
    path: '/turtle-soup',
    name: 'TurtleSoup',
    component: TurtleSoup,
    meta: {
      title: '海龟汤',
      tabbarIndex: 0,
      requiresAuth: true,
    },
  },
  {
    path: '/category',
    name: 'Category',
    component: Category,
    meta: {
      title: '功能分类',
      tabbarIndex: 1,
      requiresAuth: true,
    },
  },
  {
    path: '/my',
    name: 'MyPage',
    component: MyPage,
    meta: {
      title: '我的',
      tabbarIndex: 2,
      requiresAuth: true,
    },
  },
  {
    path: '/category/periodic',
    name: 'Periodic',
    component: Periodic,
    meta: {
      title: '周期资讯类',
      requiresAuth: true,
    },
  },
  {
    path: '/category/periodic/60s',
    name: 'SixtySeconds',
    component: SixtySeconds,
    meta: {
      title: '每天 60 秒读懂世界',
      requiresAuth: true,
    },
  },
  {
    path: '/category/periodic/ai-news',
    name: 'AiNews',
    component: AiNews,
    meta: {
      title: 'AI 资讯快报',
      requiresAuth: true,
    },
  },
  {
    path: '/category/periodic/bing-wallpaper',
    name: 'BingWallpaper',
    component: BingWallpaper,
    meta: {
      title: '必应每日壁纸',
      requiresAuth: true,
    },
  },
  {
    path: '/category/periodic/exchange-rate',
    name: 'ExchangeRate',
    component: ExchangeRate,
    meta: {
      title: '当日货币汇率',
      requiresAuth: true,
    },
  },
  {
    path: '/category/periodic/history-today',
    name: 'HistoryToday',
    component: HistoryToday,
    meta: {
      title: '历史上的今天',
      requiresAuth: true,
    },
  },
  {
    path: '/category/periodic/epic-games',
    name: 'EpicGames',
    component: EpicGames,
    meta: {
      title: 'Epic Games 游戏',
      requiresAuth: true,
    },
  },
  {
    path: '/category/utility/gold-price',
    name: 'GoldPrice',
    component: GoldPrice,
    meta: {
      title: '黄金价格',
      requiresAuth: true,
    },
  },
  {
    path: '/category/utility/gas-price',
    name: 'GasPrice',
    component: GasPrice,
    meta: {
      title: '汽油价格',
      requiresAuth: true,
    },
  },
  {
    path: '/category/utility/weather',
    name: 'Weather',
    component: Weather,
    meta: {
      title: '实时天气',
      requiresAuth: true,
    },
  },
  {
    path: '/category/utility/forecast',
    name: 'Forecast',
    component: Forecast,
    meta: {
      title: '天气预报',
      requiresAuth: true,
    },
  },
  {
    path: '/category/utility/moyu',
    name: 'Moyu',
    component: Moyu,
    meta: {
      title: '摸鱼时间',
      requiresAuth: true,
    },
  },
  {
    path: '/category/utility/lyric',
    name: 'Lyric',
    component: Lyric,
    meta: {
      title: '歌词搜索',
      requiresAuth: true,
    },
  },
  {
    path: '/category/utility/whois',
    name: 'Whois',
    component: Whois,
    meta: {
      title: 'Whois查询',
      requiresAuth: true,
    },
  },
  {
    path: '/category/utility/qrcode',
    name: 'Qrcode',
    component: Qrcode,
    meta: {
      title: '二维码生成',
      requiresAuth: true,
    },
  },
  {
    path: '/category/utility/baike',
    name: 'Baike',
    component: Baike,
    meta: {
      title: '百度百科词条',
      requiresAuth: true,
    },
  },
  {
    path: '/category/utility/translate',
    name: 'Translate',
    component: Translate,
    meta: {
      title: '在线翻译',
      requiresAuth: true,
    },
  },
  {
    path: '/category/utility/health',
    name: 'Health',
    component: Health,
    meta: {
      title: '身体健康分析',
      requiresAuth: true,
    },
  },
  {
    path: '/category/entertainment/random-music',
    name: 'RandomMusic',
    component: RandomMusic,
    meta: {
      title: '随机歌曲',
      requiresAuth: true,
    },
  },
  {
    path: '/category/entertainment/one-word',
    name: 'OneWord',
    component: OneWord,
    meta: {
      title: '一言',
      requiresAuth: true,
    },
  },
  {
    path: '/category/entertainment/fortune',
    name: 'Fortune',
    component: Fortune,
    meta: {
      title: '运势',
      requiresAuth: true,
    },
  },
  {
    path: '/category/hot',
    name: 'Hot',
    component: Hot,
    meta: {
      title: '热门榜单类',
      requiresAuth: true,
    },
  },
  {
    path: '/category/entertainment',
    name: 'Entertainment',
    component: Entertainment,
    meta: {
      title: '消遣娱乐类',
      requiresAuth: true,
    },
  },
  {
    path: '/category/utility',
    name: 'Utility',
    component: Utility,
    meta: {
      title: '实用功能类',
      requiresAuth: true,
    },
  },
  {
    path: '/category/entertainment/javascript-quiz',
    name: 'Quiz',
    component: Quiz,
    meta: {
      title: 'JavaScript趣味答题',
      requiresAuth: true,
    },
  },
  {
    path: '/category/hot/douyin',
    name: 'DouyinHot',
    component: DouyinHot,
    meta: {
      title: '抖音热搜',
      requiresAuth: true,
    },
  },
  {
    path: '/category/hot/xiaohongshu',
    name: 'XiaohongshuHot',
    component: XiaohongshuHot,
    meta: {
      title: '小红书热搜',
      requiresAuth: true,
    },
  },
  {
    path: '/category/hot/bilibili',
    name: 'BilibiliHot',
    component: BilibiliHot,
    meta: {
      title: '哔哩哔哩热搜',
      requiresAuth: true,
    },
  },
  {
    path: '/category/hot/quark',
    name: 'QuarkHot',
    component: QuarkHot,
    meta: {
      title: '夸克热点',
      requiresAuth: true,
    },
  },
  // 认证相关路由
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: {
      title: '登录',
      requiresAuth: false,
    },
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: {
      title: '注册',
      requiresAuth: false,
    },
  },
  // 用户信息相关路由
  {
    path: '/user-info',
    name: 'UserInfo',
    component: UserInfo,
    meta: {
      title: '用户信息',
      requiresAuth: true,
    },
  },
  {
    path: '/user-edit',
    name: 'UserEdit',
    component: UserEdit,
    meta: {
      title: '编辑用户信息',
      requiresAuth: true,
    },
  },
  {
    path: '/password-edit',
    name: 'PasswordEdit',
    component: PasswordEdit,
    meta: {
      title: '修改密码',
      requiresAuth: true,
    },
  },
// 404路由 - 捕获所有未定义的路径
{
  path: '/:pathMatch(.*)*',
  name: 'Error404',
  component: Error,  // 或者使用其他现有的组件作为错误页面
  meta: {
    title: '404 页面不存在',
    requiresAuth: false,
  },
},
];

// 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 路由守卫：设置页面标题和权限控制
router.beforeEach((to, _from, next) => {
  // 设置页面标题
  if (to.meta.title) {
    document.title = to.meta.title as string;
  }

  // 检查是否需要登录
  const requiresAuth = to.meta.requiresAuth !== false;
  const hasToken = !!localStorage.getItem(TOKEN_KEY);

  if (requiresAuth && !hasToken) {
    // 需要登录但没有token，跳转到登录页
    next('/login');
  } else if (!requiresAuth && hasToken && (to.path === '/login' || to.path === '/register')) {
    // 已经登录且访问登录/注册页，跳转到首页
    next('/');
  } else {
    // 其他情况正常跳转
    next();
  }
});

export default router;