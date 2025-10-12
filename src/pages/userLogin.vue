<template>
    <!-- 登录/注册卡片容器 -->
    <el-card class="logincard">
        <!-- 卡片头部插槽 -->
        <template #header>
            <div class="card-header">
                <!-- 登录/注册模式切换按钮组 -->
                <el-segmented v-model="loginRegisterMode" :options="loginOrRegCh" size="default"
                    @change="loginRegisterChange()" />
                <!-- 国际化文本：到 -->
                <span class="toStr">{{ $t('login.to') }}</span>
                <!-- 语言切换选择框 -->
                <SettingsWidget />
            </div>
            <!-- 显示登录URL文本 -->
            <p class="loginTxt">{{ loginUrl }}</p>
        </template>

        <!-- 登录/注册表单 -->
        <el-form ref="formRef" :model="formData" :rules="rules" label-position="top" label-width="100%"
            style="width: 100%">
            <!-- 用户名输入项 -->
            <el-form-item :label="$t('login.usernamePlaceholder')" prop="username">
                <el-input v-model="formData.username" :placeholder="$t('login.usernamePlaceholder')"
                    style="width: 100%" />
            </el-form-item>
            <!-- 密码输入项 -->
            <el-form-item :label="$t('login.passwordPlaceholder')" prop="password">
                <el-input v-model="formData.password" aria-label="password"
                    :placeholder="$t('login.passwordPlaceholder')" type="password" show-password style="width: 100%" />
            </el-form-item>
            <!-- 重复密码输入项 (注册模式下显示) -->
            <el-form-item :label="$t('login.repeatPassword')" prop="repeatpassword" v-if="showRegInput">
                <el-input v-model="formData.repeatpassword" aria-label="repeat-password"
                    :placeholder="$t('login.repeatPassword')" style="width: 100%" type="password" />
            </el-form-item>
            <!-- 昵称输入项 (注册模式下显示) -->
            <el-form-item :label="$t('login.nicknamePlaceholder')" prop="nickname" v-if="showRegInput">
                <el-input v-model="formData.nickname" :placeholder="$t('login.nicknamePlaceholder')"
                    style="width: 100%" />
            </el-form-item>
        </el-form>

        <!-- 卡片底部插槽 -->
        <template #footer>
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <!-- 数据管理按钮 -->
                <el-dropdown @command="handleDataManagementCommand" trigger="click">
                    <el-button type="default">
                        {{ $t('dataManagement.dataManagement') }}
                        <el-icon class="el-icon--right">
                            <arrow-down />
                        </el-icon>
                    </el-button>
                    <template #dropdown>
                        <el-dropdown-menu>
                            <el-dropdown-item command="clearAllData">{{ $t('dataManagement.clearAllData')
                            }}</el-dropdown-item>
                            <el-dropdown-item command="exportData">{{ $t('dataManagement.exportData')
                            }}</el-dropdown-item>
                            <el-dropdown-item command="importData">{{ $t('dataManagement.importData')
                            }}</el-dropdown-item>
                        </el-dropdown-menu>
                    </template>
                </el-dropdown>

                <!-- 登录/注册按钮 -->
                <el-button type="primary" @click="handleLoginOrRegister()" :disabled="loaded" :loading="loading">{{
                    loginOrRegBtn
                }}</el-button>
            </div>
        </template>
    </el-card>
</template>

<style scoped>
/* 登录卡片样式 */
.logincard {
    width: calc(100% - 16px);
    max-width: 420px;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    overflow: hidden;
}

/* "到" 文本的间距 */
.toStr {
    margin-left: 8px;
    margin-right: 16px;
}

/* 卡片头部布局 */
.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

/* 卡片头部 span 元素占据剩余空间 */
.card-header span {
    flex-grow: 1;
}


/* 登录URL文本的顶部外边距 */
.loginTxt {
    margin: 0;
    margin-top: 8px;
}

/* 记住我复选框的样式调整 */
.rememberCheckbox {
    margin-top: -2px;
    margin-right: 16px;
}
</style>

<script setup>
import { ref, onMounted, reactive, computed, watch } from 'vue' // 从 Vue 引入核心响应式API
import { useI18n } from 'vue-i18n' // 国际化库
import { useSettingsStore } from '@/stores/settings' // 自定义设置 Pinia Store
import { useRoute, useRouter } from 'vue-router'; // Vue Router 相关 Hooks
import { checkInit } from '../srv/srv' // 自定义服务函数
import { ElMessage, ElMessageBox } from 'element-plus' // Element Plus 消息提示组件
import { ArrowDown } from '@element-plus/icons-vue' // Element Plus 图标
import stim from 'stealthimjssdk' // 自定义 SDK
import SettingsWidget from '@/components/SettingsWidget.vue'; // 导入新的设置挂件组件

// 初始化 useI18n 钩子，获取翻译函数 t 和当前语言环境 locale
const { t, locale } = useI18n()

// 获取设置存储 (Pinia Store) 实例
const settingsStore = useSettingsStore()


// 获取 Vue Router 实例
const router = useRouter()

// 从路由查询参数中获取 's' 的值，通常用于表示服务器URL
const { s: qry } = useRoute().query
const loginUrl = ref(qry) // 响应式变量，用于显示登录URL

// 表单引用，用于触发表单验证
const formRef = ref()

// 响应式表单数据
const formData = reactive({
    username: '', // 用户名
    password: '', // 密码
    repeatpassword: '', // 重复密码
    nickname: '' // 昵称
})

// 响应式变量，用于控制登录/注册模式切换按钮的选中状态，初始为“登录”
const loginRegisterMode = ref(t("login.login"))

// 响应式变量，用于控制登录/注册按钮的文本，初始为“登录”
const loginOrRegBtn = ref(t("login.login"))

// 响应式变量，用于Element Plus Segmented组件的选项，包含“登录”和“注册”
const loginOrRegCh = ref([t("login.login"), t("login.register")])

// 监听语言环境变化，以便在语言切换时更新UI文本
watch(locale, () => {
    // 根据新语言更新界面文本
    loginOrRegBtn.value = t("login.login")
    loginRegisterMode.value = t("login.login")
    loginOrRegCh.value = [t("login.login"), t("login.register")]
    loginRegisterChange() // 重新调用以确保表单输入状态正确
})

// 响应式变量，控制注册相关输入框的显示与隐藏
const showRegInput = ref(false)

/**
 * @description 登录/注册模式切换时的处理函数
 */
const loginRegisterChange = () => {
    if (loginRegisterMode.value === t("login.login")) {
        loginOrRegBtn.value = t("login.login") // 切换为登录按钮文本
        showRegInput.value = false // 隐藏注册相关输入框
    } else {
        loginOrRegBtn.value = t("login.register") // 切换为注册按钮文本
        showRegInput.value = true // 显示注册相关输入框
    }
}

/**
 * @description 自定义密码复杂度校验规则
 * @param {object} rule - 校验规则对象
 * @param {string} value - 密码值
 * @param {function} callback - 回调函数
 */
const validatePasswordComplexity = (_, value, callback) => {
    if (!value) {
        return callback(new Error(t('login.passwordRequired')))
    }
    let complexity = 0
    if (/[a-z]/.test(value)) complexity++ // 小写字母
    if (/[A-Z]/.test(value)) complexity++ // 大写字母
    if (/[0-9]/.test(value)) complexity++ // 数字
    if (/[^a-zA-Z0-9]/.test(value)) complexity++ // 特殊字符

    if (complexity < 3) {
        callback(new Error(t('login.passwordComplexity'))) // 提示密码复杂度不足
    } else {
        callback() // 校验通过
    }
}

/**
 * @description 自定义重复密码校验规则
 * @param {object} rule - 校验规则对象
 * @param {string} value - 重复密码值
 * @param {function} callback - 回调函数
 */
const validateRepeatPassword = (_, value, callback) => {
    if (!value) {
        return callback(new Error(t('login.repeatPasswordRequired'))) // 提示重复密码必填
    }
    if (value !== formData.password) {
        callback(new Error(t('login.passwordMismatch'))) // 提示两次密码不一致
    } else {
        callback() // 校验通过
    }
}

// 计算属性，根据当前语言环境生成表单校验规则
const rules = computed(() => {
    return {
        username: [
            { required: true, message: t('login.usernameRequired'), trigger: 'blur' }, // 用户名必填
            { min: 3, max: 20, message: t('login.usernameLength'), trigger: 'blur' }, // 用户名长度限制
            { pattern: /^[a-zA-Z0-9_]+$/, message: t('login.usernameInvalidChar'), trigger: 'blur' } // 用户名字符限制
        ],
        password: [
            { required: true, message: t('login.passwordRequired'), trigger: 'blur' }, // 密码必填
            { min: 3, max: 20, message: t('login.passwordLength'), trigger: 'blur' }, // 密码长度限制
            { validator: validatePasswordComplexity, trigger: 'blur' } // 密码复杂度校验
        ],
        repeatpassword: [
            { required: true, message: t('login.repeatPasswordRequired'), trigger: 'blur' }, // 重复密码必填
            { validator: validateRepeatPassword, trigger: 'blur' } // 重复密码一致性校验
        ],
        nickname: [
            { required: true, message: t('login.nicknameRequired'), trigger: 'blur' }, // 昵称必填
            { min: 3, message: t('login.nicknameLength'), trigger: 'blur' } // 昵称长度限制
        ]
    }
})

/**
 * @description 处理登录或注册逻辑
 */
const handleLoginOrRegister = async () => {
    if (!formRef.value) return // 如果表单引用不存在，则直接返回

    /**
     * @description 处理页面跳转和服务器列表更新
     */
    function changePage() {
        let currentServers = settingsStore.servers; // 获取当前的服务器列表
        // 如果 qry 存在且不为空，则添加到列表中
        if (qry && typeof qry === 'string' && qry.trim() !== '') {
            currentServers.push(qry.trim());
        }
        // 去重并排序服务器列表
        const uniqueSortedServers = Array.from(new Set(currentServers)).sort();
        settingsStore.setServers(uniqueSortedServers); // 更新 settingsStore 中的服务器列表
        // 延时跳转到主页
        setTimeout(() => {
            router.push({ path: "/", query: { s: qry } })
        }, 800)
    }

    try {
        const valid = await formRef.value.validate() // 触发表单验证
        if (valid) {
            let ret = {} // 用于存储后端返回结果
            if (loginRegisterMode.value === t("login.login")) {
                // 执行登录逻辑
                loading.value = true // 显示加载状态
                ret = await stim.user.login(
                    formData.username,
                    formData.password,
                    true
                )
                loading.value = false // 隐藏加载状态
                if (ret.success) {
                    ElMessage.success(t('login.loginSuccess')) // 登录成功提示
                    changePage() // 跳转页面
                } else {
                    ElMessage.error(ret.msg) // 登录失败提示
                }
            } else {
                // 执行注册逻辑
                loading.value = true // 显示加载状态
                ret = await stim.user.register(
                    formData.username,
                    formData.password,
                    formData.nickname
                )
                if (ret.success) {
                    // 注册成功后自动登录
                    let ret2 = await stim.user.login(
                        formData.username,
                        formData.password,
                        true
                    )
                    loading.value = false // 隐藏加载状态
                    if (ret2.success) {
                        ElMessage.success(t('login.registerSuccess')) // 注册成功提示
                        changePage() // 跳转页面
                    } else {
                        ElMessage.error(ret.msg) // 自动登录失败提示
                    }
                } else {
                    loading.value = false // 隐藏加载状态
                    ElMessage.error(ret.msg) // 注册失败提示
                }
            }
        } else {
            ElMessage.error(t('login.validationFailed')) // 表单验证失败提示
        }
    } catch (error) {
        // 捕获异步操作中的错误
        console.error("Login/Register error:", error);
        ElMessage.error(t('login.validationFailed')) // 提示表单验证或网络请求失败
    }
}

/**
 * @description 处理数据管理命令
 * @param {string} command - 命令类型
 */
const handleDataManagementCommand = async (command) => {
    switch (command) {
        case 'clearAllData':
            await handleClearAllData()
            break
        case 'exportData':
            await handleExportData()
            break
        case 'importData':
            await handleImportData()
            break
    }
}

/**
 * @description 清除所有数据
 */
const handleClearAllData = async () => {
    try {
        // 确认对话框
        await ElMessageBox.confirm(
            t('dataManagement.clearConfirm'),
            t('dataManagement.clearAllData'),
            {
                confirmButtonText: t('mainPage.userInfo.save'),
                cancelButtonText: t('mainPage.userInfo.cancel'),
                type: 'warning',
            }
        )

        // 获取所有IndexedDB数据库名称
        const databases = await window.indexedDB.databases()

        // 删除所有IndexedDB数据库
        for (const db of databases) {
            if (db.name) {
                window.indexedDB.deleteDatabase(db.name)
            }
        }

        // 清除localStorage
        localStorage.clear()

        // 清除sessionStorage
        sessionStorage.clear()

        ElMessage.success(t('dataManagement.clearSuccess'))

        // 刷新页面
        setTimeout(() => {
            window.location.reload()
        }, 1000)

    } catch (error) {
        if (error !== 'cancel') {
            console.error('Clear data error:', error)
            ElMessage.error(error.message || t('dataManagement.importFailed'))
        }
    }
}

/**
 * @description 导出数据
 */
const handleExportData = async () => {
    try {
        // 生成数据库名称
        const dbName = `stim-${qry?.replace(/[\\/]/g, '-') || 'default'}`

        // 打开IndexedDB数据库
        const request = window.indexedDB.open(dbName)

        request.onsuccess = (event) => {
            const db = event.target.result

            // 检查keyval表是否存在
            if (!db.objectStoreNames.contains('keyval')) {
                db.close()
                ElMessage.warning(t('dataManagement.noDataToExport'))
                return
            }

            const transaction = db.transaction(['keyval'], 'readonly')
            const store = transaction.objectStore('keyval')
            const getRequest = store.get('database')

            getRequest.onsuccess = (e) => {
                const data = e.target.result
                if (!data) {
                    ElMessage.warning(t('dataManagement.noDataToExport'))
                    db.close()
                    return
                }

                // 创建Blob并下载 - 正确处理二进制数据
                const blob = new Blob([data], { type: 'application/octet-stream' })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = 'save.db'
                document.body.appendChild(a)
                a.click()
                document.body.removeChild(a)
                URL.revokeObjectURL(url)

                ElMessage.success(t('dataManagement.exportSuccess'))
                db.close()
            }

            getRequest.onerror = () => {
                ElMessage.warning(t('dataManagement.noDataToExport'))
                db.close()
            }
        }

        request.onerror = () => {
            ElMessage.warning(t('dataManagement.noDataToExport'))
        }

    } catch (error) {
        console.error('Export data error:', error)
        ElMessage.error(error.message || t('dataManagement.importFailed'))
    }
}

/**
 * @description 导入数据
 */
const handleImportData = async () => {
    try {
        // 创建文件输入元素
        const input = document.createElement('input')
        input.type = 'file'
        input.accept = '.db'

        input.onchange = async (e) => {
            const file = e.target.files[0]
            if (!file) return

            try {
                // 读取文件为ArrayBuffer
                const arrayBuffer = await file.arrayBuffer()
                const data = new Uint8Array(arrayBuffer)

                // 生成数据库名称
                const dbName = `stim-${qry?.replace(/[\\/]/g, '-') || 'default'}`

                // 打开IndexedDB数据库
                const request = window.indexedDB.open(dbName)

                request.onsuccess = (event) => {
                    const db = event.target.result

                    // 创建keyval表（如果不存在）
                    if (!db.objectStoreNames.contains('keyval')) {
                        db.createObjectStore('keyval')
                    }

                    const transaction = db.transaction(['keyval'], 'readwrite')
                    const store = transaction.objectStore('keyval')
                    store.put(data, 'database')

                    transaction.oncomplete = () => {
                        ElMessage.success(t('dataManagement.importSuccess'))
                        db.close()
                        location.reload();
                    }

                    transaction.onerror = () => {
                        ElMessage.error(t('dataManagement.importFailed'))
                        db.close()
                        location.reload();
                    }
                }

                request.onerror = () => {
                    ElMessage.error(t('dataManagement.importFailed'))
                }

            } catch (error) {
                console.error('Import data error:', error)
                ElMessage.error(t('dataManagement.importFailed'))
            }
        }

        input.click()

    } catch (error) {
        console.error('Import data error:', error)
        ElMessage.error(error.message || t('dataManagement.importFailed'))
    }
}

// 响应式变量，控制按钮是否禁用，初始为true（加载中）
const loaded = ref(true)
// 响应式变量，控制按钮的加载状态
const loading = ref(false)

/**
 * @description 组件挂载生命周期钩子
 */
onMounted(async () => {
    // 异步等待 checkInit 完成
    (async () => {
        await new Promise(resolve => {
            function checkOl() {
                if (checkInit()) {
                    resolve() // 如果 checkInit 成功，则解析 Promise
                } else {
                    setTimeout(checkOl, 100) // 否则每100ms重试
                }
            }
            checkOl()
        })
        loaded.value = false // checkInit 完成后，解除按钮禁用状态
    })();

    loginUrl.value = qry // 确保 loginUrl 再次赋值，以防异步加载问题
})
</script>
