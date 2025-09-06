<template>
    <el-config-provider :locale="elementPlusLocale">
        <router-view></router-view>
    </el-config-provider>
    <span class="version-text">StealthIMWeb v0.0.1-1</span>
    <span class="version-text-second">JSSDK v0.0.23</span>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElConfigProvider } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import en from 'element-plus/es/locale/lang/en'

const { locale } = useI18n()

const elementPlusLocale = computed(() => {
    // 根据当前应用的语言选择 Element Plus 的语言包
    return locale.value === 'zh-cn' ? zhCn : en
})
</script>

<style scoped>
router-view {
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0;
}

.version-text {
    position: fixed;
    /* 固定定位 */
    bottom: 10px;
    /* 距离底部10px */
    right: 10px;
    /* 距离右侧10px */
    color: rgba(128, 128, 128, 0.5);
    /* 灰色50%透明度 */
    font-size: 12px;
    /* 字体大小12px */
    z-index: 9999;
    /* 确保在最上层 */
    user-select: none;
    /* 禁用文本选择 */
    -webkit-user-select: none;
    /* 禁用文本选择 (WebKit) */
    -moz-user-select: none;
    /* 禁用文本选择 (Mozilla) */
    -ms-user-select: none;
    /* 禁用文本选择 (IE/Edge) */
    pointer-events: none;
    /* 允许点击事件透传 */
}

.version-text-second {
    position: fixed;
    /* 固定定位 */
    bottom: 25px;
    /* 距离底部25px，位于主版本号上方 */
    right: 10px;
    /* 距离右侧10px */
    color: rgba(128, 128, 128, 0.5);
    /* 灰色50%透明度 */
    font-size: 8px;
    /* 字体大小8px */
    z-index: 9999;
    /* 确保在最上层 */
    user-select: none;
    /* 禁用文本选择 */
    -webkit-user-select: none;
    /* 禁用文本选择 (WebKit) */
    -moz-user-select: none;
    /* 禁用文本选择 (Mozilla) */
    -ms-user-select: none;
    /* 禁用文本选择 (IE/Edge) */
    pointer-events: none;
    /* 允许点击事件透传 */
}
</style>
