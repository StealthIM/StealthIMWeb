<template>
    <!-- 使用 ElScrollbar 组件作为滚动容器 -->
    <el-scrollbar ref="scrollbarRef" @scroll="handleElScroll">
        <!-- 撑开总高度的元素，用于生成原生滚动条 -->
        <div class="scroll-sizer" :style="{ height: (totalHeight + TOP_PADDING + BOTTOM_PADDING) + 'px' }"></div>
        <!-- 实际渲染内容的容器，通过 transform 实现滚动效果 -->
        <div class="scroll-content" :style="{ top: (topSpaceHeight + TOP_PADDING) + 'px' }">
            <chat-message v-for="msgItem in showMessagesNow" :key="msgItem.id" :nickname="msgItem.sender"
                :content="msgItem.content" :is-self="msgItem.isSelf" :timestamp="msgItem.timestamp" :type="msgItem.type"
                :hash="msgItem.fileHash" @update:height="newHeight => UpdateElemHeight(msgItem.id, newHeight)"
                @download-file="(name, hash) => { emit('download-file', name, hash) }"></chat-message>
        </div>
        <div class="scroll-content-precalc">
            <chat-message v-for="msgItemPre in showMessagesPreCalc" :key="msgItemPre.id" :nickname="msgItemPre.sender"
                :content="msgItemPre.content" :is-self="msgItemPre.isSelf" :timestamp="msgItemPre.timestamp"
                :type="msgItemPre.type" :hash="msgItemPre.fileHash"
                @update:height="newHeight => PreUpdateElemHeight(msgItemPre.id, newHeight)"></chat-message>
        </div>
    </el-scrollbar>
</template>

<style scoped>
:deep(.el-scrollbar__view) {
    position: relative;
    /* 为内部绝对定位元素提供基准 */
}

.scroll-sizer {
    width: 1px;
    position: absolute;
    top: 0;
    left: 0;
    z-index: -1;
    /* 置于内容下方，不影响交互 */
}

.scroll-content {
    position: absolute;
    /* 相对于容器进行定位 */
    top: 0;
    left: 0;
    width: 100%;
    box-sizing: border-box;
}

.scroll-content-precalc {
    position: absolute;
    /* 相对于容器进行定位 */
    top: 0;
    left: 0;
    width: 100%;
    box-sizing: border-box;
    z-index: -2;
    visibility: hidden;
}
</style>

<script setup>
import ChatMessage from '@/components/ChatMessage.vue';
import { ref, onMounted, reactive, nextTick } from 'vue';
import { ElScrollbar } from 'element-plus'; // 导入 ElScrollbar

const props = defineProps({
    /**
     * @description 异步加载历史消息的回调函数
     * @returns {Promise<Array>} 返回消息数组, 越旧的消息在越前面
     */
    loadHistory: {
        type: Function,
        required: true
    },
});

const PRELOAD_UP_COUNT = 20; // 向上预加载数量
const PRELOAD_DOWN_COUNT = 20; // 向下预加载数量
const PRECALC_UP_COUNT = 50; // 向上预计算数量
const PRECALC_DOWN_COUNT = 50; // 向下预计算数量
const TOP_PADDING = ref(64); // 顶部空隙
const BOTTOM_PADDING = ref(190); // 底部空隙
const PRELOAD_HEIGHT = 0; // 预加载的高度

const scrollbarRef = ref(null); // ElScrollbar 组件的引用
const isLoadingHistory = ref(false); // 是否正在加载历史消息
const totalHeight = ref(0); // 项目的理论总高度
const topSpaceHeight = ref(0); // 顶部空隙高度

const allMessages = reactive([]); // 存储所有消息
const messagesHeightCache = {}; // 存储消息对应的高度缓存

const showMessagesNow = ref([]); // 当前显示的消息
const showMessagesPreCalc = ref([]); // 预计算的消息

const emit = defineEmits(['downloadFile']);

const scrollbarValMirror = ref(0)
/* 如 {
    id: 1,
    body: ...
} */

function max(a, b) {
    return a > b ? a : b;
}
function min(a, b) {
    return a < b ? a : b;
}
function defaultVal(a, def) {
    if (typeof a == "undefined") {
        return def;
    }
    return a;
}

function getWindowHeight() {
    return scrollbarRef.value?.wrapRef.clientHeight;
}
function getScrollHeight() {
    // console.log(scrollbarRef.value?.wrapRef.scrollTop - TOP_PADDING.value, totalHeight.value - getWindowHeight())
    return min(max(scrollbarValMirror.value - TOP_PADDING.value, 0), totalHeight.value - getWindowHeight());
}
function showMsg() {
    if (allMessages.length == 0) {
        return
    }
    var baseElemID = 0;
    var baseHeight = 0;
    for (var i = 0; i < allMessages.length; i++) {
        baseHeight += defaultVal(messagesHeightCache[allMessages[i]?.id], PRELOAD_HEIGHT);
        if (baseHeight > getScrollHeight()) {
            baseElemID = i;
            break;
        }
    }

    // 计算msgid的起点和终点
    var start = max(baseElemID - PRELOAD_UP_COUNT, 0);
    for (i = baseElemID; i >= start; i--) {
        baseHeight -= defaultVal(messagesHeightCache[allMessages[i]?.id], PRELOAD_HEIGHT);
    }
    var end = min(baseElemID + PRELOAD_DOWN_COUNT, allMessages.length - 1);
    // console.log(start, end)

    var newShowMessages = [];
    for (i = start; i <= end; i++) {
        newShowMessages.push(allMessages[i]);
    }


    var startCalc = max(baseElemID - PRECALC_UP_COUNT, 0);
    var endCalc = min(baseElemID + PRECALC_DOWN_COUNT, allMessages.length - 1);
    var msgid, idx;
    var newPreShowMessages = [];
    for (i = startCalc; i <= start; i++) {
        if (messagesHeightCache[allMessages[i]]) {
            continue;
        }
        // 查找判断
        msgid = allMessages[i].id
        idx = newPreShowMessages.findIndex((msg) => msg.id == msgid)
        if (idx != -1) {
            continue;
        }
        newPreShowMessages.push(allMessages[i]);
    }
    for (i = end; i <= endCalc; i++) {
        if (messagesHeightCache[allMessages[i]]) {
            continue;
        }
        // 查找判断
        msgid = allMessages[i].id
        idx = newPreShowMessages.findIndex((msg) => msg.id == msgid)
        if (idx != -1) {
            continue;
        }
        newPreShowMessages.push(allMessages[i]);
    }


    showMessagesNow.value = newShowMessages;
    showMessagesPreCalc.value = newPreShowMessages;
    nextTick(() => {
        topSpaceHeight.value = baseHeight;
    });
}

var scrollToBottomFlag = false
var updateLock = false;
var totalScrollDiff = 0
function updateInNewTick() {
    if (updateLock) {
        return;
    }
    updateLock = true;
    nextTick(() => {
        updateLock = false;
        showMsg();
        if (totalScrollDiff != 0) {
            scrollbarValMirror.value += totalScrollDiff;
            scrollbarRef.value.setScrollTop(scrollbarValMirror.value);
            totalScrollDiff = 0
        }
        if (scrollToBottomFlag) {
            scrollToBottomFlag = false;
            scrollToBottom();
        }
    })
}


function UpdateElemHeight(msgid, newHeight) {
    var valuediff = 0
    valuediff += newHeight
    if (messagesHeightCache[msgid]) {
        valuediff -= messagesHeightCache[msgid];
    }
    messagesHeightCache[msgid] = newHeight;
    totalHeight.value += valuediff;
    totalScrollDiff += valuediff;
    updateInNewTick();
}
function PreUpdateElemHeight(msgid, newHeight) {
    UpdateElemHeight(msgid, newHeight);
    showMessagesPreCalc.value.splice(showMessagesPreCalc.value.findIndex((msg) => msg.id == msgid), 1);
}

function addNewMsgs(msg) {
    // msg是list
    allMessages.push(...msg);
    if (getScrollHeight() + getWindowHeight() > totalHeight.value) {
        scrollToBottomFlag = true;
    }
    updateInNewTick();
}

async function handleLoadHistory() {
    if (isLoadingHistory.value) {
        return;
    }
    isLoadingHistory.value = true;
    var addHistory = await props.loadHistory(defaultVal(allMessages[0]?.id, -1))
    for (var i = addHistory.length - 1; i >= 0; i--) {
        allMessages.unshift(addHistory[i]);
        messagesHeightCache[addHistory[i].id] = PRELOAD_HEIGHT;
    }

    showMsg();

    // var nowScrollHeight = totalHeight.value;
    // var oldScrollVal = getScrollHeight()

    // await new Promise(resolve => {
    //     nextTick(() => {
    //         resolve();
    //     })
    // })
    // await new Promise(resolve => {
    //     nextTick(() => {
    //         resolve();
    //     })
    // })

    // var diffHeight = getScrollHeight() - nowScrollHeight;
    // scrollbarRef.value.setScrollTop(oldScrollVal + diffHeight);
    isLoadingHistory.value = false;
}



function scrollToBottom() {
    // if (scrollbarRef.value) {
    //     scrollbarRef.value.setScrollTop(totalHeight.value + 999999999);
    //     showMsg();
    // }
}

function handleElScroll() {
    scrollbarValMirror.value = scrollbarRef.value?.wrapRef.scrollTop;
    showMsg();
    // 加载历史
    if (getScrollHeight() <= getWindowHeight() / 2 && totalHeight.value > getWindowHeight()) {
        handleLoadHistory();
    }
}

onMounted(() => {
    // 初始加载历史消息并滚动到底部
    handleLoadHistory()
})

defineExpose({
    addNewMsgs,
});
</script>
