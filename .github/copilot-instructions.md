# StealthIMWeb AI 开发指南

## 项目架构概述

StealthIMWeb 是一个基于 Vue 3 + Vite + Element Plus 的即时通讯 Web 客户端，使用 `stealthimjssdk` SDK 进行通信。

### 核心架构
- **前端框架**: Vue 3 + Composition API + `<script setup>`
- **UI 组件库**: Element Plus
- **状态管理**: Pinia (替代 Vuex)
- **路由**: Vue Router 4
- **国际化**: Vue I18n
- **构建工具**: Vite

### 关键目录结构
```
src/
├── components/     # 可复用组件
├── pages/         # 页面组件
├── stores/        # Pinia 状态管理
├── srv/           # 服务层 (SDK 封装)
├── i18n/          # 国际化配置
├── locales/       # 语言文件
└── assets/        # 静态资源
```

## 开发模式与约定

### 1. 组件设计模式
- 使用 `<script setup>` 语法
- Props 使用 TypeScript 风格注释定义类型
- 组件事件使用 `defineEmits` 声明
- 暴露方法使用 `defineExpose`

示例 (`src/components/InputCard.vue`):
```vue
const props = defineProps({
    isSending: { type: Boolean, default: false },
    lightdarkStringReverse: { type: String, required: true }
});

const emit = defineEmits(['sendMessage', 'openFilebox', 'uploadFile']);
```

### 2. 状态管理模式
- 使用 Pinia stores 管理应用状态
- 设置存储在 localStorage 中持久化
- 文件任务状态使用单独的 store

示例 (`src/stores/settings.js`):
```javascript
export const useSettingsStore = defineStore('settings', {
    state: () => ({
        language: localStorage.getItem('language') || 'zh-cn',
        theme: localStorage.getItem('theme') || 'light'
    }),
    actions: {
        setLanguage(lang) {
            this.language = lang
            localStorage.setItem('language', lang)
        }
    }
});
```

### 3. 路由与初始化
- 路由守卫处理 SDK 初始化
- 通过 URL query 参数 `s` 传递服务器地址
- 初始化逻辑在 `src/srv/srv.js`

路由配置 (`src/router/index.js`):
```javascript
router.beforeEach((to, from, next) => {
    const { s } = to.query;
    if (!s && to.path !== '/servers') {
        next({ path: '/servers' });
        return;
    }
    init(s); // SDK 初始化
    next();
});
```

### 4. 虚拟滚动实现
- `ExtraScroll` 组件实现自定义虚拟滚动
- 使用二分查找维护消息顺序
- 预加载和预计算机制优化性能

关键配置 (`src/components/ExtraScroll.vue`):
```javascript
const PRELOAD_UP_COUNT = 20;    // 向上预加载数量
const PRECALC_UP_COUNT = 50;    // 向上预计算数量
const TOP_PADDING = ref(64);    // 顶部空隙
```

### 5. 国际化模式
- 使用 Vue I18n 进行文本国际化
- Element Plus 语言包自动切换
- 语言设置持久化到 localStorage

语言切换 (`src/components/SettingsWidget.vue`):
```vue
<el-select v-model="selectedLocale" @change="changeLocale">
    <el-option label="English" value="en-us" />
    <el-option label="中文 (简体)" value="zh-cn" />
</el-select>
```

## 开发工作流

### 构建命令
```bash
npm run dev      # 开发服务器
npm run build    # 生产构建
npm run preview  # 预览构建结果
npm run lint     # 代码检查修复
```

### 关键依赖
- `stealthimjssdk`: 核心通信 SDK
- `element-plus`: UI 组件库
- `pinia`: 状态管理
- `vue-i18n`: 国际化
- `ace-builds`: 代码编辑器

### 样式约定
- 使用 CSS 变量主题系统
- 移动端响应式设计 (breakpoint: 500px)
- Element Plus 暗色模式支持

## 注意事项

1. **SDK 初始化**: 必须通过 URL 参数 `s` 传递服务器地址
2. **消息排序**: 消息按 ID 升序排列，使用二分查找维护顺序
3. **虚拟滚动**: 大量消息时使用虚拟滚动优化性能
4. **文件存储**: 设置使用 localStorage，聊天记录使用 IndexedDB
5. **移动端适配**: 使用响应式布局和触摸友好的交互

## 调试技巧

- 使用 Vue DevTools 调试组件状态
- 检查 localStorage 中的设置数据
- 监控网络请求到 StealthIM SDK
- 使用浏览器开发者工具检查虚拟滚动性能