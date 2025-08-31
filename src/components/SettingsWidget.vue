<template>
    <!-- 设置挂件容器 -->
    <div class="settings-widget">
        <!-- 语言切换选择框 -->
        <el-select v-model="selectedLocale" @change="changeLocale" :placeholder="$t('login.language')"
            style="width: 120px; margin-left: auto;">
            <el-option label="English" value="en-us" />
            <el-option label="中文 (简体)" value="zh-cn" />
        </el-select>
        <!-- 亮暗模式切换开关 -->
        <el-switch v-model="isDarkTheme" @change="toggleTheme" :active-action-icon="Moon" :inactive-action-icon="Sunny"
            inline-prompt style="margin-left: 15px;" class="light-dark-ch" />
    </div>
</template>

<style scoped>
/* 设置挂件的容器样式 */
.settings-widget {
    display: flex;
    align-items: center;
    margin-left: auto; /* 自动边距使其靠右 */
}

/* 亮暗模式切换开关的自定义样式 */
.light-dark-ch {
    --el-switch-on-color: var(--el-bg-color-mute);
    --el-switch-off-color: var(--el-bg-color-mute);
    --el-switch-border-color: var(--el-border-color);
}
</style>

<script setup>
import { ref, onMounted, watch } from 'vue'; // 从 Vue 引入核心响应式API
import { useI18n } from 'vue-i18n'; // 国际化库
import { Sunny, Moon } from '@element-plus/icons-vue'; // Element Plus 图标
import { useDark } from '@vueuse/core'; // VueUse 库，用于管理暗黑模式
import { useSettingsStore } from '@/stores/settings'; // 自定义设置 Pinia Store
import { changeLang } from '../srv/srv'; // 自定义服务函数

// 初始化 useI18n 钩子，获取翻译函数 t 和当前语言环境 locale
const { locale } = useI18n();

// 获取设置存储 (Pinia Store) 实例
const settingsStore = useSettingsStore();

// 初始化 useDark 钩子，用于控制全局暗黑模式
const isDark = useDark();

// 响应式变量，用于绑定语言选择框的值
const selectedLocale = ref('');

// 响应式变量，用于绑定主题切换开关的值
const isDarkTheme = ref(false);

/**
 * @description 切换应用主题 (亮色/暗色)
 */
const toggleTheme = () => {
    isDark.value = isDarkTheme.value; // 直接将开关状态同步到 useDark
    settingsStore.setTheme(isDark.value ? 'dark' : 'light'); // 更新 Pinia Store
};

/**
 * @description 切换语言环境
 */
const changeLocale = () => {
    settingsStore.setLanguage(selectedLocale.value); // 更新 Pinia Store 中的语言
    locale.value = selectedLocale.value; // 更新 useI18n 的语言环境
    changeLang(); // 调用自定义服务函数，可能会触发其他依赖语言的更新
    };

// 监听 Pinia Store 中语言状态的变化，确保组件UI同步
watch(() => settingsStore.currentLanguage, (newLang) => {
    selectedLocale.value = newLang;
    locale.value = newLang;
});

// 监听 Pinia Store 中主题状态的变化，确保组件UI同步
watch(() => settingsStore.currentTheme, (newTheme) => {
    isDarkTheme.value = newTheme === 'dark';
    isDark.value = isDarkTheme.value;
});

/**
 * @description 组件挂载生命周期钩子
 */
onMounted(() => {
    // 初始化语言状态
    const storeLanguage = settingsStore.currentLanguage;
    selectedLocale.value = storeLanguage;
    locale.value = storeLanguage;

    // 初始化主题状态
    // 优先从 Pinia store 获取，其次是 localStorage
    const savedTheme = settingsStore.currentTheme || localStorage.getItem('theme');
    isDarkTheme.value = savedTheme === 'dark';
    toggleTheme(); // 调用一次以确保 useDark 和 store 的状态一致
});
</script>
