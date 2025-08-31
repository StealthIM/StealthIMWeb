<template>
    <el-config-provider :locale="elementPlusLocale">
        <router-view></router-view>
    </el-config-provider>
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
</style>
