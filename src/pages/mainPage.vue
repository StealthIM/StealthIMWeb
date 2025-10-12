<template>
    <UserInfoDialog v-if="userDialogVisible" :user-info="userinfo" @update-success="handleUpdateSuccess()"
        @close="userDialogVisible = false" />
    <AddGroupDialog v-if="addGroupDialogVisible" @join-success="forceUpdateGrps()"
        @close="addGroupDialogVisible = false" />
    <CreateGroupDialog v-if="createGroupDialogVisible" @create-success="forceUpdateGrps()"
        @close="createGroupDialogVisible = false" />
    <FileTransferDialog :lightdarkStringReverse="lightdarkStringReverse" ref="fileboxRef" />
    <!-- 主应用容器 -->
    <div class="main" height="100%">
        <!-- 移动端切换按钮 -->
        <el-button v-if="isMobileView && !showUserPanelInMobile" class="mobile-toggle-button" @click="toggleUserPanel"
            circle>
            <el-icon>
                <Menu></Menu>
            </el-icon>
        </el-button>

        <!-- Element Plus 分割器，用于布局左右两部分内容 -->
        <el-splitter height="100%">
            <!-- 左侧面板：用户列表区域 -->
            <el-splitter-panel :size="leftPanelSize" :min="200" :collapsible="!isMobileView" height="100%"
                class="panel-left" :resizable="!isMobileView">
                <div class="panel-left-inner">
                    <el-button type="primary" plain round :icon="Search" class="groupadd-btn"
                        @click="() => { addGroupDialogVisible = true }">{{
                            t('mainPage.joinGroup') }}</el-button>
                    <el-button type="primary" plain circle :icon="Plus" class="groupcreate-btn"
                        @click="() => { createGroupDialogVisible = true }"></el-button>
                    <!-- 滚动条组件，确保内容溢出时可滚动 -->
                    <el-scrollbar class="users">
                        <div style="height:64px;width:100%;"></div>
                        <!-- 用户列表内容在此处渲染 -->
                        <el-button v-for="([key, value]) in rendergrp" :key="key" tag="div" role="button"
                            class="grp-button" text :bg="nowChooseGrp == key" @click="changeGrp(key)">
                            <div class="grp-btn-grpname">{{ value.name != "" ? value.name : "[" + key + "]" }}</div>
                            <div class="grp-btn-grpid">{{ t('mainPage.groupIdLabel') }}: {{ key }}</div>
                        </el-button>
                    </el-scrollbar>
                    <el-collapse class="user-collapse">
                        <el-collapse-item :title="userNickName" name="1" class="user-panel">
                            <!-- 用户操作面板内容：采用 Flexbox 布局 -->
                            <div class="user-panel-content">
                                <!-- 左侧：显示用户名，文本可溢出省略 -->
                                <el-text type="info" class="user-name-text">{{
                                    t('mainPage.usernameLabel') }}: {{
                                        userName }}</el-text>
                                <!-- 右侧：操作按钮组 -->
                                <div class="user-actions">
                                    <el-button type="primary" text class="user-action-button"
                                        @click="userDialogVisible = true">{{
                                            t('mainPage.profileButton') }}</el-button>
                                    <el-button type="danger" text class="user-action-button" @click="logout()">
                                        {{
                                            t('mainPage.logoutButton') }}
                                    </el-button>
                                </div>
                            </div>
                            <!-- 独立的设置组件容器 -->
                            <div class="settings-widget-container">
                                <SettingsWidget />
                            </div>
                        </el-collapse-item>
                    </el-collapse>
                </div>
            </el-splitter-panel>
            <!-- 右侧面板：聊天区域 -->
            <el-splitter-panel :min="300" height="100%" class="panel-chat"
                v-if="(!isMobileView) || !showUserPanelInMobile">
                <el-button class="group-manager-btn" :icon="MoreFilled" plain circle type="info"
                    @click="groupManagerVisible = true" v-if="nowChooseGrp != 0"></el-button>
                <div class="chat">
                    <ExtraScroll ref="extraScrollRef" v-if="isAppReady"
                        style="width: 100%; flex-grow: 1; min-height: 0;" :load-history="loadHistory"
                        :key="nowChooseGrp" @download-file="(filename, hash) => {
                            nextTick(
                                () => { fileboxRef.download(filename, 0, hash) })
                        }"></ExtraScroll>
                    <!-- 引入重构后的输入卡片组件 -->
                    <div class="input-card-container">
                        <InputCard v-model:editorContent="editorContent" v-model:expandInput="expandInput"
                            :lightdarkStringReverse="lightdarkStringReverse" :is-sending="isSending"
                            @send-message="handleSendMessage" @open-filebox="() => { fileboxRef.show() }" @upload-file="(file = null) => {
                                nextTick(
                                    () => { fileboxRef.upload(nowChooseGrp, file) })
                            }" v-if="nowChooseGrp != 0" />
                    </div>
                </div>
                <el-drawer v-model="groupManagerVisible" :title="t('mainPage.groupManager')" direction="rtl"
                    append-to-body :lock-scroll="false" :destroy-on-close="true">
                    <GroupManager :group-id="nowChooseGrp.toString()" :username="userName" />
                </el-drawer>
            </el-splitter-panel>
        </el-splitter>
    </div>
</template>

<style>
.el-message-box {
    box-shadow: none !important;
    border: 1px solid var(--el-border-color) !important;
}

.el-overlay {
    background-color: #00000000;
    position: absolute !important;
    width: 600px !important;
    max-width: 100% !important;
    right: 0px !important;
    left: auto !important;
}

.el-drawer {
    box-shadow: none;
    border-left: 1px solid var(--el-border-color);
    /* border-radius: 2px; */
    border-top-left-radius: 8px;
    border-bottom-left-radius: 8px;
    width: 600px !important;
    max-width: calc(100% - 32px) !important;
}
</style>

<style scoped>
.main {
    width: 100%;
    height: 100%;
}

/* 聊天区域样式 */
.chat {
    width: 100%;
    height: 100%;
    position: relative;
    display: flex;
    flex-direction: column;
}

.message-list-scrollbar {
    flex-grow: 1;
    padding-bottom: 0px;
    /* 为浮动输入框预留空间 */
    box-sizing: border-box;
}

.message-list {
    padding: 20px;
    display: flex;
    flex-direction: column-reverse;
    padding-bottom: 180px;
}

.input-card-container {
    width: 100%;
    background: var(--el-bg-color);
    box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
    flex-shrink: 0;
    z-index: 10;
}

.user-panel {
    width: calc(100% - 24px);
    margin-left: 16px;
    flex-shrink: 0;
}

.panel-left {
    box-sizing: border-box;
}

.panel-left-inner {
    display: flex;
    flex-direction: column;
    height: 100%;
    position: relative;
}


.groupadd-btn {
    position: absolute;
    top: 16px;
    right: 56px;
    z-index: 10;
}

.groupcreate-btn {
    position: absolute;
    top: 16px;
    right: 16px;
    z-index: 10;
}

.users {
    flex-grow: 1;
    min-height: 0;
}

.user-collapse {
    flex-shrink: 0;
}

/* 用户面板内容区域 Flexbox 布局，支持换行 */
.user-panel-content {
    display: flex;
    /* 启用 Flexbox 布局，实现水平排列 */
    justify-content: space-between;
    /* 元素两端对齐，将用户名和按钮组分开 */
    align-items: center;
    /* 垂直居中对齐 */
    width: 100%;
    /* 确保容器占满可用宽度 */
    flex-wrap: wrap;
    /* 允许在空间不足时换行 */
    row-gap: 8px;
    /* 为换行后的元素添加垂直间距 */
}

/* 用户名文本样式 */
.user-name-text {
    white-space: nowrap;
    /* 防止文本换行 */
    overflow: hidden;
    /* 隐藏溢出部分 */
    text-overflow: ellipsis;
    /* 溢出时显示省略号 */
}

/* 用户操作按钮容器 */
.user-actions {
    display: flex;
    /* 让按钮在内部也使用 Flexbox */
    flex-shrink: 0;
    /* 防止按钮组在空间不足时被压缩 */
    margin-left: 0px;
    /* 与左侧用户名保持一定间距 */
}

/* 设置组件容器样式 */
.settings-widget-container {
    margin-top: 12px;
    /* 与上方的用户操作区域添加间距 */
}

.user-action-button {
    margin-left: 0px;
}

/* 移动端切换按钮样式 */
.mobile-toggle-button {
    position: absolute;
    top: 16px;
    left: 16px;
    z-index: 2000;
    /* 确保在对话框等元素之上 */
}

/* 禁用状态下的分割器触发条 */
/* 当分割器被禁用时（移动视图），隐藏拖动条 */
.el-splitter.is-disabled :deep(.el-splitter__trigger-bar) {
    display: none;
}

.grp-button {
    display: block;
    width: calc(100% - 12px);
    margin: 6px;
    height: 64px;
    position: relative;
}

.grp-btn-grpname {
    position: absolute;
    top: 12px;
    left: 16px;
    right: 16px;
    height: 20px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 16px;
    text-align: left;
}

.grp-btn-grpid {
    position: absolute;
    top: 38px;
    left: 16px;
    right: 36px;
    height: 20px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    text-align: left;
    font-size: 12px;
    color: var(--el-text-color-secondary);
}

.group-manager-btn {
    position: absolute;
    width: 32px;
    height: 32px;
    top: 16px;
    right: 16px;
    z-index: 10;
}
</style>

<script setup>
import { onMounted, onUnmounted, ref, computed, nextTick } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { ElLoading, ElMessage } from 'element-plus';
import InputCard from '@/components/InputCard.vue'; // 导入新创建的 InputCard 组件
import SettingsWidget from '@/components/SettingsWidget.vue';
import UserInfoDialog from '@/components/UserInfoDialog.vue';
import AddGroupDialog from '@/components/AddGroupDialog.vue';
import CreateGroupDialog from '@/components/CreateGroupDialog.vue';
import FileTransferDialog from '@/components/FileTransferDialog.vue';
import GroupManager from '@/components/GroupManage.vue';
import ExtraScroll from '@/components/ExtraScroll.vue';
import { Menu, Plus, Search, MoreFilled } from '@element-plus/icons-vue';

import { getNamesTask } from '@/components/getDataCache'

// 导入 StealthIM SDK
import stim from 'stealthimjssdk';
// 导入设置相关的 Pinia Store
import { useSettingsStore } from '@/stores/settings';
// 导入服务层的方法，用于语言切换和初始化检查
import { checkInit } from '../srv/srv';

// 获取设置 Store 实例
const settingsStore = useSettingsStore();
const isAppReady = ref(false); // 应用是否准备就绪的状态

// 获取 i18n 实例的 locale 引用，用于动态切换语言
const { t } = useI18n();


const fileboxRef = ref(null);

const nowChooseGrp = ref(0)

const groupManagerVisible = ref(false);



// 移动端响应式处理
const isMobileView = ref(false);
const showUserPanelInMobile = ref(true);

const leftPanelSize = computed(() => {
    if (isMobileView.value) {
        return showUserPanelInMobile.value ? 'calc(100% - 8px)' : '0px';
    }
    return '220px';
});

const checkScreenWidth = () => {
    isMobileView.value = window.innerWidth < 500;
    if (!isMobileView.value) {
        showUserPanelInMobile.value = true;
    }
};

const toggleUserPanel = () => {
    showUserPanelInMobile.value = !showUserPanelInMobile.value;
};

// 获取 Vue Router 实例
const router = useRouter();
// 获取 Vue Route 实例，用于访问当前路由信息
const route = useRoute();

// 从路由查询参数中获取会话信息 's'
// 使用解构赋值直接获取并重命名为 sessionIdQueryParam
const { s: sessionIdQueryParam } = route.query;

// --- 状态管理 ---
// 编辑器内容的响应式引用，通过 v-model 传递给子组件
const editorContent = ref('');
// 输入框展开状态的响应式引用，通过 v-model 传递给子组件
const expandInput = ref(false);
// 主题模式字符串 ('light' 或 'dark')，作为 prop 传递给子组件
const lightdarkStringReverse = computed(() => settingsStore.currentTheme === 'dark' ? 'light' : 'dark');

// --- component refs ---
const extraScrollRef = ref(null);

// --- 状态管理 ---
const isSending = ref(false);

/**
 * @description 处理发送消息事件，由 InputCard 组件触发
 * @param {string} content - 消息内容
 */
const handleSendMessage = async (content, type = 0) => {
    if (!content || content.trim() === '') {
        ElMessage.warning(t('mainPage.error.emptyMessage'));
        return;
    }
    if (!extraScrollRef.value) {
        console.error('ExtraScroll component is not ready.');
        return;
    }

    isSending.value = true;
    try {
        // const message = {
        //     id: `local-${Date.now()}`, // 使用本地唯一ID用于key
        //     sender: userNickName.value,
        //     content: content,
        //     isSelf: true,
        //     timestamp: new Date().getTime(),
        // };

        var ret = await stim.message.sendMessage(nowChooseGrp.value, editorContent.value, type)

        if (!ret.success) {
            ElMessage.error(t('mainPage.error.sendMessageFailed') + ": " + ret.msg);
        } else {
            editorContent.value = '';
        }


        // 3. 调用SDK发送消息 (这是一个示例，请替换为您的真实SDK调用)
        // console.log(`Sending message via SDK: ${content}`);
        // const result = await stim.message.sendTextMessage('TARGET_USER_OR_GROUP_ID', content);
        // if(!result.success) throw new Error(result.message);


        // await new Promise(resolve => setTimeout(resolve, 500)); // 模拟网络延迟
        // console.log('Message sent successfully via SDK');

    } catch (error) {
        console.error('Failed to send message:', error);
        ElMessage.error(t('mainPage.error.sendMessageFailed'));
        // 可以在此实现消息发送失败的UI反馈，例如在消息旁显示一个重试按钮
    } finally {
        isSending.value = false; // 无论成功或失败，都解除按钮的禁用状态
    }
};

// 创建一个包含500条模拟消息的列表
// const mockMessages = Array.from({ length: 1000 }, (_, i) => ({
//     id: i,
//     sender: i % 5 === 0 ? '对方' : '我', // 使用 '我' 表示自己
//     content: `这是模拟消息 #${i}。这条消息用于测试虚拟滚动列表的性能和行为。`,
//     isSelf: i % 5 !== 0,
//     timestamp: new Date().getTime() - (500 - i) * 60 * 1000, // 消息时间递减
// }));


var closeFunc = () => { }
var oldGrpID = -1
var changing = false
var multichanging = false

async function callbackMsg(data) {
    // console.log("Callback msg", data)
    if (Number(data.groupid) !== nowChooseGrp.value) {
        return
    }
    var addMsgs = []
    for (var i = 0; i < data.data.length; i++) {
        if (data.data[i].type == 4 && data.data[i].length > 0 && data.data[i].msg[0] == '.') {
            // 隐藏文件
            continue
        }
        addMsgs.push({
            id: Number(data.data[i].msg_id),
            sender: data.data[i].msg_sender,
            isSelf: data.data[i].msg_sender === userName.value,
            content: data.data[i].msg_content,
            timestamp: Number(data.data[i].msg_msgTime),
            msgType: data.data[i].msg_type,
            fileHash: data.data[i].msg_fileHash,
            type: data.data[i].msg_type
        })
    }
    addMsgs = addMsgs.reverse()
    extraScrollRef.value.addNewMsgs(addMsgs);
    // if (grpid != nowChooseGrp.value) {
    //     return
    // }
}

stim.message.setMsgCallback(callbackMsg)

async function changeGroupSync() {
    if (multichanging) {
        return
    }
    if (changing) {
        // 等待
        multichanging = true
        await new Promise((resolve) => {
            var check = () => {
                if (!changing) {
                    resolve()
                }
                setTimeout(check, 100)
            }
            check()
        })
    }
    if (oldGrpID == nowChooseGrp.value) {
        return
    }
    if (nowChooseGrp.value == 0) {
        return
    }
    closeFunc()
    changing = true
    oldGrpID = nowChooseGrp.value
    stim.message.pullMessage(nowChooseGrp.value, (close) => {
        closeFunc = close
        changing = false
        multichanging = false
    }).then((data) => {
        if (!data.success) {
            ElMessage.error(t('mainPage.error.loadMessageFailed') + ": " + data.msg)
            console.error(data.msg)
        }
    })
}


/**
 * @description 加载历史消息的回调函数, 传递给 ExtraScroll 组件
 * @returns {Promise<Array>} 返回消息数组
 */
const loadHistory = async (startid) => {
    changeGroupSync()
    try {
        if (nowChooseGrp.value === 0) {
            return []
        }
        const endIndex = Number((Number(startid) === -1) ? 0 : Number(startid));
        var retdata = await stim.message.searchMessage(nowChooseGrp.value, endIndex, 128, 0)
        console.log("Load local history:", retdata, nowChooseGrp.value, endIndex)
        var ret = retdata.data.msg

        if (retdata.data.need_request || retdata.data.length == 0) {
            var lastmsg = endIndex
            if (ret.length > 0) {
                lastmsg = ret[0].msg_id
            }

            var retremote = await stim.message.getHistory(nowChooseGrp.value, lastmsg)
            if (!retremote.success) {
                ElMessage.error('Load Failed!')
            }
            var retmsgs = retremote.data
            console.log("Load remote history:", retremote)
            ret.push(...retmsgs)

        }

        var history = []
        // console.log(ret)

        for (var i = 0; i < ret.length; i++) {
            if (ret[i].msg_type == 4 && ret[i].msg_content.length > 0 && ret[i].msg_content[0] == '.') {
                // 隐藏文件
                continue
            }
            history.push({
                id: ret[i].msg_id,
                sender: ret[i].msg_sender,
                isSelf: ret[i].msg_sender === userName.value,
                content: ret[i].msg_content,
                timestamp: Number(ret[i].msg_msgTime),
                msgType: ret[i].msg_type,
                fileHash: ret[i].msg_fileHash,
                type: ret[i].msg_type
            })
        }

        return history.reverse();

    } catch (error) {
        console.error('Failed to load history:', error);
        return []; // 出错时返回空数组
    }
};


const userNickName = ref('')
const userName = ref('')

const userDialogVisible = ref(false)
const addGroupDialogVisible = ref(false)
const createGroupDialogVisible = ref(false)

async function handleUpdateSuccess() {
    // 更新本地状态
    const newUserInfo = (await stim.user.getUserInfo()).data;
    userinfo = newUserInfo;
    userNickName.value = newUserInfo.nickname;
}

var userinfo = {}

/**
 * 初始化函数
 * 执行登录逻辑，显示加载动画，并根据登录结果进行路由跳转
 */

var loading = null
async function initializeApplication() {
    // 显示加载动画
    try {
        // 等待直到 checkInit 返回 true，表示初始化完成
        await new Promise(resolve => {
            const checkInitializationStatus = () => {
                if (checkInit()) {
                    resolve();
                } else {
                    // 每隔 100 毫秒检查一次初始化状态
                    setTimeout(checkInitializationStatus, 100);
                }
            };
            checkInitializationStatus();
        });

        // 调用 StealthIM SDK 进行会话登录
        const sessionRet = await stim.user.loginWithSession();

        // 检查登录是否成功
        if (!sessionRet.success) {
            // 如果登录失败，立即关闭加载动画
            loading.close();
            // 重定向到登录页面，并带上原始的会话查询参数
            router.push({ path: '/login', query: { s: sessionIdQueryParam } });
            return; // 提前退出函数
        }

        userinfo = (await stim.user.getUserInfo()).data;
        userNickName.value = userinfo.nickname;
        userName.value = userinfo.username;
        // 在此处初始化其他用户信息，如果它们存在于 userinfo 对象中
        // 例如:
        // editableEmail.value = userinfo.email || ''
        // editablePhone.value = userinfo.phone || ''

        (async () => {
            await stim.group.refershGroups()
            await updateGrps()
        })();

        stim.startBackgroundSync();
        getNamesTask()
        isAppReady.value = true; // 设置应用为就绪状态

    } catch (error) {
        // 捕获可能发生的错误
        console.error('Application initialization failed:', error);
        // 发生错误时，确保关闭加载动画
        loading.close();
        // 同样重定向到登录页面
        router.push({ path: '/login', query: { s: sessionIdQueryParam } });
        isAppReady.value = true; // 即使失败也要设置为就绪，防止页面卡住
    }
}

async function logout() {
    await stim.user.logout();
    ElMessage.success(t('mainPage.logoutSuccess'));
    // 刷新页面
    location.reload();
}

const groups = ref(new Map())

const rendergrp = ref([])

async function updateGrps() {
    groups.value = await stim.group.getGroups()
    rendergrp.value = Array.from(groups.value.entries())
    // console.log
    // console.log('updateGrps', groups.value)
    // groups.value = [{ "groupid": 1, "name": "" }]
}

function forceUpdateGrps() {
    console.log("Froce Update Groups")
    setTimeout(async () => {
        await stim.group.refershGroups()
        await updateGrps()
    }, 1000)
}

var changeGrpTimeout = false

async function changeGrp(gripd) {
    showUserPanelInMobile.value = false
    if (nowChooseGrp.value == gripd) {
        return
    }
    if (changeGrpTimeout) {
        return
    }
    changeGrpTimeout = true
    nowChooseGrp.value = gripd
    setTimeout(() => {
        changeGrpTimeout = false
    }, 500);
}

// 组件挂载后执行的生命周期钩子
onMounted(async () => {
    loading = ElLoading.service({
        lock: true, // 锁定屏幕
        text: t('mainPage.loading'), // 加载文本
        background: 'var(--el-bg-color)', // 背景颜色，使用 Element Plus 的 CSS 变量
    });
    // 调用初始化函数
    await initializeApplication();
    checkScreenWidth();
    window.addEventListener('resize', checkScreenWidth);
    stim.group.setGroupCallback(updateGrps)
    updateGrps()
    loading.close();
    setInterval(updateGrps, 30000)
});

onUnmounted(() => {
    window.removeEventListener('resize', checkScreenWidth);
});
</script>
