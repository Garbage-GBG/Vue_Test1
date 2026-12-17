import {createApp} from 'vue'
import {createRouter,createWebHashHistory} from 'vue-router'
import {ConfigProvider,Button,Input,InputNumber,Select,Modal,Drawer,Table,Tag,Timeline,Empty,Checkbox,Switch,Popconfirm,Alert} from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'
import './market.css'
import App from './App.vue'
import Market from './Market.vue'
const router=createRouter({history:createWebHashHistory(),routes:[{path:'/',component:Market},{path:'/account',component:()=>import('./Account.vue')},{path:'/admin',component:()=>import('./Admin.vue')},{path:'/:other(.*)*',redirect:'/'}],scrollBehavior(to,from,saved){return saved??(to.path!==from.path?{top:0}:undefined)}})
const app=createApp(App).use(router)
for(const component of [ConfigProvider,Button,Input,InputNumber,Select,Modal,Drawer,Table,Tag,Timeline,Empty,Checkbox,Switch,Popconfirm,Alert]) app.use(component)
app.mount('#app')
