import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
// 引入Vant UI组件库
import { Button, Cell, CellGroup, NavBar, Field, Dialog, Toast, Loading, Tabbar, TabbarItem, Form } from 'vant'
import 'vant/lib/index.css'

const app = createApp(App)

// 注册Vant组件
app.use(Button)
app.use(Cell)
app.use(CellGroup)
app.use(NavBar)
app.use(Field)
app.use(Dialog)
app.use(Toast)
app.use(Loading)
app.use(Tabbar)
app.use(TabbarItem)
app.use(Form)

// 使用路由
app.use(router)

app.mount('#app')
