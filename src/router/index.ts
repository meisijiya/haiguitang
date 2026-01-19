import { createRouter, createWebHistory } from 'vue-router';
import { TOKEN_KEY } from '../types/auth';

// 定义路由组件
// 注意：这里使用动态导入，实现路由懒加载
const TurtleSoup = () => import('../views/TurtleSoup.vue');
const Quiz = () => import('../views/Quiz.vue');
const Category = () => import('../views/Category.vue');
const MyPage = () => import('../views/MyPage.vue');
const Login = () => import('../views/Login.vue');
const Register = () => import('../views/Register.vue');
const UserInfo = () => import('../views/UserInfo.vue');
const UserEdit = () => import('../views/UserEdit.vue');
const PasswordEdit = () => import('../views/PasswordEdit.vue');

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
    path: '/quiz',
    name: 'Quiz',
    component: Quiz,
    meta: {
      title: '趣味答题',
      tabbarIndex: 3,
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
  // 404路由
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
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