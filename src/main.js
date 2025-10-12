import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'

import router from './router'
import i18n from './i18n';

import ElementPlus from 'element-plus'
// import zhCn from 'element-plus/es/locale/lang/zh-cn'
// import en from 'element-plus/es/locale/lang/en'
import "element-plus/dist/index.css"
import 'element-plus/theme-chalk/dark/css-vars.css'
import { createPinia } from 'pinia'

import { registerDebugTools } from './debugtools'


const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(i18n);
app.use(ElementPlus, {
    i18n: i18n.global,
});

registerDebugTools()

app.mount('#app')
