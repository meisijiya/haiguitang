import { createRouter, createWebHistory } from 'vue-router';

// 定义路由组件
// 注意：这里使用动态导入，实现路由懒加载
const TurtleSoup = () => import('../views/TurtleSoup.vue');
const Quiz = () => import('../views/Quiz.vue');
const Category = () => import('../views/Category.vue');
const MyPage = () => import('../views/MyPage.vue');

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
    },
  },
  {
    path: '/category',
    name: 'Category',
    component: Category,
    meta: {
      title: '功能分类',
      tabbarIndex: 1,
    },
  },
  {
    path: '/my',
    name: 'MyPage',
    component: MyPage,
    meta: {
      title: '我的',
      tabbarIndex: 2,
    },
  },
  {
    path: '/quiz',
    name: 'Quiz',
    component: Quiz,
    meta: {
      title: '趣味答题',
      tabbarIndex: 3,
    },
  },
];

// 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 路由守卫：设置页面标题
router.beforeEach((to, _from, next) => {
  if (to.meta.title) {
    document.title = to.meta.title as string;
  }
  next();
});

export default router;