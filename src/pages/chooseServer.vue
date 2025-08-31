<template>
    <el-card class="choosecard">
        <template #header>
            <div class="card-header">
                <!-- 页面标题，使用国际化显示 -->
                <span>{{ $t('chooseServer.title') }}</span>
                <SettingsWidget />
            </div>
        </template>

        <!-- 服务器选择下拉框 -->
        <el-select v-model="choose_server" :placeholder="$t('chooseServer.chooseServerPlaceholder')" @change="chooseSrv"
            style="width: 100%">
            <el-option v-for="srv in servers" :key="srv" :label="srv" :value="srv" />
        </el-select>
        <p class="splittext">{{ $t('chooseServer.or') }}</p>
        <!-- 手动输入服务器地址的输入框 -->
        <el-input v-model="input_addr" style="width: 100%" :placeholder="$t('chooseServer.addressPlaceholder')">
            <template #prepend>
                <!-- 协议选择下拉框 -->
                <el-select v-model="select_prototype" placeholder="Select" style="width: 95px"
                    :empty-values="[null, undefined]">
                    <el-option label="https://" value="https://" />
                    <el-option label="http://" value="http://" />
                    <el-option label="Any" value="" />
                </el-select>
            </template>
            <!-- 当选择https或http协议时，自动添加/api/v1后缀 -->
            <template #append v-if="select_prototype !== ''">
                /api/v1
            </template>
        </el-input>

        <template #footer>
            <div style="text-align: right;">
                <!-- 下一步按钮，点击后根据选择或输入进行路由跳转 -->
                <el-button type="primary" @click="chooseSrvBtn()">{{ $t('chooseServer.nextButton') }}</el-button>
            </div>
        </template>
    </el-card>
</template>

<style scoped>
/* 样式部分 */
.choosecard {
    width: calc(100% - 16px);
    max-width: 450px;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    overflow: hidden;
}

.splittext {
    margin: 16px;
    text-align: center;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.card-header span {
    flex-grow: 1;
}

</style>

<script setup>
import { ref } from 'vue' // 引入 ref, onMounted
import { useSettingsStore } from '@/stores/settings' // 设置存储
import { useRouter } from 'vue-router' // 路由钩子
import SettingsWidget from '@/components/SettingsWidget.vue'; // 导入新的设置挂件组件

// 初始化路由实例
const router = useRouter()
// 初始化设置存储实例
const settingsStore = useSettingsStore()

// 可选服务器列表，从设置存储中获取
const servers = ref(settingsStore.servers)

// 选中的服务器地址，默认为空
const choose_server = ref("")
// 协议选择，默认为 https://
const select_prototype = ref("https://")
// 手动输入的服务器地址
const input_addr = ref("")


/**
 * 路由跳转到指定服务器地址
 * @param {string} srv - 服务器地址
 */
const navigateToServer = (srv) => {
    router.push({ path: '/', query: { s: srv } })
}

/**
 * 处理服务器选择下拉框的变更事件
 */
const chooseSrv = () => {
    if (choose_server.value) { // 确保有选中的服务器
        navigateToServer(choose_server.value)
    }
}

/**
 * 处理手动输入服务器地址后的“下一步”按钮点击事件
 */
const chooseSrvBtn = () => {
    // 拼接完整的服务器地址
    const full_addr = select_prototype.value + input_addr.value + (select_prototype.value !== '' ? '/api/v1' : '')
    if (full_addr) { // 确保地址不为空
        navigateToServer(full_addr)
    }
}

</script>
