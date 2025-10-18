<template>
    <div class="chat-message" :class="{ 'is-self': isSelf, 'loading': isLoading }" ref="messageRef">
        <div class="avatar-container">
            <el-avatar :style="{ backgroundColor: avatarColor }">
                {{ nickname.charAt(0).toUpperCase() }}
            </el-avatar>
        </div>
        <div class="message-container">
            <div class="message-header">
                <span class="nickname">{{ getNickname(nickname) }}</span>
                <span class="timestamp">{{ formattedTimestamp }}</span>
            </div>
            <div class="message-body">
                <div v-if="type === 4" class="file-card" @click="downloadFile()">
                    <div class="file-icon">
                        <el-icon :size="30">
                            <Document />
                        </el-icon>
                    </div>
                    <div class="file-info">
                        <div class="file-name">{{ content }}</div>
                        <div class="file-size">{{ getSize(props.hash) }}</div>
                    </div>
                </div>
                <div v-else class="message-content markdown-body"
                    :class="{ 'markdown-body-dark': isDark, 'markdown-body-light': !isDark }" v-html="renderedContent">
                </div>
            </div>
            <div class="message-space"></div>
        </div>
    </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted, nextTick } from 'vue';
import MarkdownIt from 'markdown-it';
import { getNickname, getSize } from "./getDataCache";
import { Document } from '@element-plus/icons-vue';
import 'github-markdown-css/github-markdown.css'; // 引入 GitHub Markdown 样式
import { useDark } from '@vueuse/core'; // 引入 useDark

const avatarColor = ref('var(--el-color-primary)');
const isDark = useDark(); // 从 vueuse 读取是否是暗模式

const isLoading = ref(true) // 防抖

async function calcAvatarColor(username) {
    var hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(username + "3"))
    var hexes = Array.from(new Uint8Array(hash))
    const h = hexes[1] % 360
    const s = 50 + (hexes[0] % 10);
    const l = 50 + (hexes[2] % 10);
    avatarColor.value = `hsl(${h}, ${s}%, ${l}%) !important`;
    return `hsl(${h}, ${s}%, ${l}%)`;
}

const props = defineProps({
    nickname: {
        type: String,
        required: true,
    },
    timestamp: {
        type: [String, Number, Date],
        required: true,
    },
    content: {
        type: String,
        required: true,
    },
    isSelf: {
        type: Boolean,
        default: false,
    },
    type: {
        type: Number, // 0: 普通消息，4: 文件
        default: 0,
    },
    hash: {
        type: String,
        default: "",
    }
});

// 定义组件可以发出的自定义事件
// 'update:height' 事件用于将组件的实时高度传递给父组件
const emit = defineEmits(['update:height', 'downloadFile']);

// 创建一个模板引用 (template ref)，用于获取组件根元素的 DOM 实例
const messageRef = ref(null);

// 使用 ResizeObserver 来报告高度，这比 onMounted/onUpdated 更可靠，
// 因为它能捕捉到所有引起尺寸变化的因素（如图片加载、字体变化等）。
onMounted(() => {
    if (!messageRef.value) return;

    nextTick(() => {
        isLoading.value = false
    })

    const resizeObserver = new ResizeObserver(() => {
        // 当组件的尺寸发生变化时，发出新的高度
        if (messageRef.value) {
            emit('update:height', messageRef.value, messageRef.value.offsetHeight + 16);
        }
    });
    calcAvatarColor(props.nickname)

    resizeObserver.observe(messageRef.value);

    // 移除原有的亮暗模式监听，改用 useDark
    // const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    // isDark.value = mediaQuery.matches; // 初始化亮暗模式
    // const handler = (event) => {
    //     isDark.value = event.matches;
    // };
    // mediaQuery.addEventListener('change', handler);

    // 在组件卸载时，停止观察，以防内存泄漏
    onUnmounted(() => {
        resizeObserver.disconnect();
        // mediaQuery.removeEventListener('change', handler); // 移除事件监听器
    });
});

// 初始化 markdown-it，并启用 breaks 选项以支持聊天换行
const md = new MarkdownIt({
    breaks: true,
});

const renderedContent = computed(() => {
    // 使用 markdown-it 同步渲染
    return md.render(props.content || '');
});


const downloadFile = () => {
    // TODO: 实现文件下载逻辑
    // console.log('Download: ', props.content, props.hash);
    emit('downloadFile', props.content, props.hash);
};

const formattedTimestamp = computed(() => {
    const date = new Date(props.timestamp * 1000);
    const year = date.getFullYear().toString(); // 年
    const month = (date.getMonth() + 1).toString()
    const day = date.getDate().toString()
    const hours = date.getHours().toString().padStart(2, '0'); // 小时，补零
    const minutes = date.getMinutes().toString().padStart(2, '0'); // 分钟，补零
    const seconds = date.getSeconds().toString().padStart(2, '0'); // 秒，补零
    return `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
});



</script>

<style scoped>
.chat-message {
    display: flex;
    /* margin-bottom: 16px; */
    align-items: flex-start;
}

/* 右对齐（自己发送的消息） */
.chat-message.is-self {
    flex-direction: row-reverse;
}

.avatar-container {
    margin: 0 10px;
}

.avatar {
    width: 40px;
    height: 40px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    font-weight: bold;
    color: white;
}

.message-container {
    display: flex;
    flex-direction: column;
    max-width: calc(100% - 70px);
}

.message-header {
    display: flex;
    align-items: center;
    margin-bottom: 5px;
}

/* 自己的消息头部反向排列 */
.is-self .message-header {
    flex-direction: row-reverse;
}

.nickname {
    font-weight: bold;
    margin: 0 10px;
    color: var(--el-text-color-secondary);
    font-size: 12px;
}

.message-body {
    display: flex;
}

.is-self .message-body {
    justify-content: flex-end;
}

.message-content {
    background-color: var(--el-fill-color-light);
    border-radius: 10px;
    padding: 10px 15px;
    max-width: 68%;
    position: relative;
    word-wrap: break-word;
    word-break: break-all;
    text-align: left;
    color: var(--el-text-color-regular);
}

.is-self .message-content {
    background-color: var(--el-color-primary-light-9);
}

/* 模拟气泡尖角 */
/* .message-content::before {
    content: '';
    position: absolute;
    top: 10px;
    width: 0;
    height: 0;
    border-style: solid;
    border-width: 6px 8px 6px 0;
    border-color: transparent var(--el-fill-color-light) transparent transparent;
} */

.is-self .message-content::before {
    right: -8px;
    left: auto;
    border-width: 6px 0 6px 8px;
    border-color: transparent transparent transparent var(--el-color-primary-light-9);
}

/* 样式穿透，用于渲染 Markdown 内容 */
/* 移除原有的样式穿透，因为 github-markdown-css 已经处理了 */
/* :deep(.message-content p) {
    margin: 0;
}

:deep(.message-content h1),
:deep(.message-content h2),
:deep(.message-content h3),
:deep(.message-content h4),
:deep(.message-content h5),
:deep(.message-content h6) {
    margin-top: 0.5em;
    margin-bottom: 0.5em;
}

:deep(.message-content ul),
:deep(.message-content ol) {
    padding-left: 20px;
} */

.file-card {
    width: 240px;
    height: 60px;
    background-color: var(--el-fill-color-light);
    border-radius: 10px;
    padding: 10px;
    display: flex;
    align-items: center;
    cursor: pointer;
    transition: background-color 0.3s;
}

.is-self .file-card {
    background-color: var(--el-color-primary-light-9);
}

.file-card:hover {
    background-color: var(--el-fill-color);
}

.is-self .file-card:hover {
    background-color: var(--el-color-primary-light-8);
}

.file-icon {
    margin-right: 10px;
    color: var(--el-color-primary);
}

.file-info {
    flex-grow: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
}

.file-name {
    font-weight: bold;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    color: var(--el-text-color-primary);
    width: calc(100% - 24px);
}

.file-size {
    font-size: 12px;
    color: var(--el-text-color-secondary);
}

.message-space {
    height: 16px;
}

.loading {
    height: 80px !important;
    max-height: 80px !important;
}
</style>
