<template>
    <!-- 输入卡片容器 -->
    <el-card :class="{ 'input-card': true, 'input-card-full': expandInput }" shadow="always"
        @dragenter.prevent="handleDragEnter" @dragleave.prevent="handleDragLeave" @dragover.prevent="handleDragOver"
        @drop.prevent="handleDrop">
        <!-- 拖拽文件遮罩 -->
        <div v-if="showDragOverlay" class="drag-overlay">
            <el-icon :size="52" color="var(--el-color-primary)">
                <DocumentAdd />
            </el-icon>
            <p>{{ $t('mainPage.dropFileToSend') }}</p>
        </div>
        <!-- ACE Editor 编辑器实例 -->
        <v-ace-editor ref="aceEditorRef" class="input" v-model:value="editorContent" :lang="editorLang" :theme="theme"
            :options="options" width="100%" height="100%" />
        <!-- 发送按钮 -->
        <el-button size="small" class="sendbtn" type="primary" :disabled="isSending" @click="handleSend">
            <span v-if="isSending">{{ $t('mainPage.sending') }}</span>
            <span v-else>⌘+↩ {{ $t('mainPage.send') }}</span>
        </el-button>
        <!-- 工具栏 -->
        <div class="tools">
            <!-- 展开/折叠输入框 -->
            <el-tooltip :content="$t('mainPage.expandCollapse')" placement="bottom" :effect="lightdarkStringReverse">
                <el-button :class="{ 'btntools': true, 'expandbtn': true, 'expandbtn-expand': expandInput }"
                    type="default" :icon="ArrowUpBold" size="small" text circle @click="expandInput = !expandInput" />
            </el-tooltip>
            <!-- 文件盒子 -->
            <el-tooltip :content="$t('mainPage.fileBox')" placement="bottom" :effect="lightdarkStringReverse">
                <el-badge is-dot :offset="[-6, 6]" class="item" :hidden="fileTaskStore.unfinishedTasks === 0">
                    <el-button class="btntools" type="default" :icon="Files" size="small" text circle
                        @click="openFilebox()" />
                </el-badge>
            </el-tooltip>
            <!-- 发送文件 -->
            <el-tooltip :content="$t('mainPage.sendFile')" placement="bottom" :effect="lightdarkStringReverse">
                <el-button class="btntools" type="default" :icon="DocumentAdd" size="small" text circle
                    @click="uploadFile()" />
            </el-tooltip>
            <!-- 发送图片 -->
            <!-- <el-tooltip :content="$t('mainPage.sendImage')" placement="bottom" :effect="lightdarkStringReverse">
                <el-button class="btntools" type="default" :icon="Picture" size="small" text circle />
            </el-tooltip> -->
            <!-- 发送表情 -->
            <el-tooltip :content="$t('mainPage.sendEmoji')" placement="bottom" :effect="lightdarkStringReverse">
                <el-button class="btntools" type="default" :icon="PictureRounded" size="small" text circle />
            </el-tooltip>
        </div>
    </el-card>
</template>

<script setup>
// 导入 Vue 的 ref 功能
import { ref, onMounted } from 'vue';
// 导入 Element Plus 图标
import { ArrowUpBold, Files, DocumentAdd, PictureRounded } from '@element-plus/icons-vue'
import { useFileTaskStore } from '../stores/fileTask'; // 导入文件任务状态管理

// 导入 ACE Editor 相关
import { VAceEditor } from 'vue3-ace-editor'
import '../editor/theme' // 导入自定义主题
import 'ace-builds/src-noconflict/mode-markdown';
import 'ace-builds/src-noconflict/ext-language_tools';
import 'ace-builds/src-noconflict/mode-text';
import 'ace-builds/src-noconflict/mode-javascript';
import 'ace-builds/src-noconflict/mode-python';
import 'ace-builds/src-noconflict/mode-golang';
import 'ace-builds/src-noconflict/mode-c_cpp';
import 'ace-builds/src-noconflict/mode-json';
import 'ace-builds/src-noconflict/mode-html';
import ace from 'ace-builds';
import langUrl from '../editor/lang?url';

// 配置 ACE Editor 的模块 URL
ace.config.setModuleUrl('ace/mode/markdown-lang', langUrl);
// 设置 ACE Editor 的基础路径
ace.config.set('basePath', '/node_modules/ace-builds/src-noconflict/');

// --- Props ---
// 定义从父组件接收的属性
const props = defineProps({
    // 主题模式字符串 ('light' 或 'dark')，用于 el-tooltip 的 effect
    lightdarkStringReverse: {
        type: String,
        required: true,
        default: 'dark'
    },
    // 是否正在发送中，用于禁用发送按钮
    isSending: {
        type: Boolean,
        default: false,
    },
});


// --- v-model ---
// 使用 defineModel 创建与父组件的双向数据绑定
// 编辑器内容
const editorContent = defineModel('editorContent', { type: String, required: true });
// 输入框是否展开的状态
const expandInput = defineModel('expandInput', { type: Boolean, required: true });

// --- Emits ---
// 定义组件可以发出的自定义事件
const emit = defineEmits(['sendMessage', 'openFilebox', 'uploadFile']);
const openFilebox = function () {
    emit('openFilebox')
}
const uploadFile = function (file = null) {
    emit('uploadFile', file)
}


// --- Template Refs ---
const aceEditorRef = ref(null);

// --- Methods ---
/**
 * @description 处理发送消息的逻辑
 */
const handleSend = () => {
    if (props.isSending || !editorContent.value || editorContent.value.trim() === '') {
        return; // 如果正在发送或内容为空，则不执行任何操作
    }
    emit('sendMessage', editorContent.value);
};

// 拖拽相关状态
const showDragOverlay = ref(false);
const dragCounter = ref(0); // 新增：拖拽计数器

// 拖拽事件处理
const handleDragEnter = (event) => {
    // 检查拖拽的数据类型是否包含文件
    if (event.dataTransfer.types.includes('Files')) {
        dragCounter.value++; // 进入时增加计数
        showDragOverlay.value = true;
    }
};

const handleDragLeave = () => {
    dragCounter.value--; // 离开时减少计数
    if (dragCounter.value === 0) { // 只有当计数为0时才隐藏遮罩
        showDragOverlay.value = false;
    }
};

const handleDragOver = (event) => {
    event.preventDefault();

};

const handleDrop = (event) => {
    event.preventDefault();
    dragCounter.value = 0; // 拖放后重置计数器
    showDragOverlay.value = false;

    const files = event.dataTransfer.files;
    if (files.length > 0) {
        // 处理文件上传逻辑
        // console.log('Dropped files:', files); // 移除旧的日志
        uploadFile(files[0]); // 调用 uploadFile 方法发送第一个文件
    }
};

// --- Lifecycle Hooks ---
onMounted(() => {
    if (aceEditorRef.value) {
        const editor = aceEditorRef.value.getAceInstance();
        // 添加自定义命令，用于快捷键发送
        editor.commands.addCommand({
            name: 'sendMessage',
            bindKey: { win: 'Ctrl-Enter', mac: 'Command-Enter' },
            exec: handleSend,
            readOnly: true // 确保在任何模式下都能触发
        });
    }
});

// --- ACE Editor 配置 ---
// 编辑器语言模式
const editorLang = ref('markdown-lang');
// 编辑器主题
const theme = ref('maintheme');
// 编辑器具体选项配置
const options = {
    fontSize: 14, // 字体大小
    enableBasicAutocompletion: false, // 禁用基本自动补全
    enableLiveAutocompletion: false, // 禁用实时自动补全
    enableSnippets: false, // 禁用代码片段
    showPrintMargin: false, // 不显示打印边距
    highlightActiveLine: true, // 高亮当前行
    tabSize: 4, // Tab 宽度
    wrap: true, // 自动换行
    autoScrollEditorIntoView: true, // 自动滚动到视图
    enableMultiselect: false, // 禁用多选
    showLineNumbers: true, // 显示行号
};

// const sendFile = async () => {
//     // 选择文件
//     const fileInput = document.createElement('input');
//     fileInput.type = 'file';
//     fileInput.accept = 'image/*';
//     fileInput.click();

//     var ret = await new Promise((resolve) => {
//         fileInput.addEventListener('change', async (event) => {
//             const file = event.target.files[0];
//             if (!file) {
//                 resolve(null);
//             }
//             resolve(file);
//         })
//     })
//     if (ret == null) {
//         return;
//     }
//     // 读取文件
//     const reader = new FileReader();
//     reader.readAsDataURL(ret);
//     await new Promise((resolve) => {
//         reader.onload = function (event) {
//             resolve(event.target.result);
//         }
//     })

// }

const fileTaskStore = useFileTaskStore(); // 初始化文件任务状态管理

</script>

<style scoped>
/* 输入卡片样式 */
.input-card {
    position: absolute;
    bottom: 32px;
    height: 130px;
    padding: 0;
    --el-card-padding: 8px;
    /* 覆盖 Element Plus 卡片内边距 */
    width: calc(100% - 64px);
    max-width: 680px;
    left: 50%;
    transform: translateX(-50%);
    transition: all .3s ease-in-out;
    /* 高度、宽度变化的过渡动画 */
}

/* 全屏输入卡片样式 */
.input-card-full {
    width: calc(100% - 64px);
    max-width: calc(100% - 64px);
    height: calc(60vh - 64px);
}

/* 编辑器区域样式 */
.input {
    position: absolute;
    left: 0px;
    right: 0px;
    top: 4px;
    bottom: 32px;
}

/* 发送按钮样式 */
.sendbtn {
    position: absolute;
    bottom: 4px;
    right: 4px;
}

/* 工具栏容器样式 */
.tools {
    position: absolute;
    bottom: 4px;
    left: 4px;
}

/* 工具栏按钮样式 */
.btntools {
    margin-left: 2px;
}

/* 展开/折叠按钮样式 */
.expandbtn {
    transition: all .18s;
    transform: rotate(0deg);
}

/* 展开状态下的按钮样式 */
.expandbtn-expand {
    transition: all .18s;
    transform: rotate(180deg);
}

/* 拖拽文件遮罩样式 */
.drag-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background-color: var(--el-bg-color-overlay);
    border-radius: 4px;
    z-index: 10;
    /* 确保在其他元素之上 */
}

.canvas {
    position: absolute;
    display: hidden;
}
</style>
