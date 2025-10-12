<template>
    <!-- 文件传输任务队列对话框 -->
    <el-dialog v-model="visible" :title="t('mainPage.file.transferQueue')" draggable :modal="false"
        :modal-penetrable="true" :lock-scroll="false" :close-on-click-modal="false" class="dialog-show"
        style="box-shadow: none; border: 1px solid var(--el-border-color); width: calc(100% - 16px); max-width: 700px"
        @close="handleClose">
        <el-scrollbar style="width: 100%; height: 400px;">
            <el-card v-for="task in tasks" :key="task.id" shadow="none" class="filecard">
                <el-tooltip :content="task.name" trigger="click" :effect="props.lightdarkStringReverse">
                    <template #content>
                        {{ task.name }}<br />LocalFile: {{ task.localpath }}
                    </template>
                    <span class="filename-text"><el-tag tpe="primary" style="margin-right: 8px">{{ task.type ===
                        'upload' ?
                        t('mainPage.file.upload') :
                        t('mainPage.file.download') }}</el-tag>{{ task.name }}</span>
                </el-tooltip>
                <el-tooltip :content="task.hash" trigger="click" :effect="props.lightdarkStringReverse">
                    <span class="filehash-text">{{ task.hash.substring(0, 8) }}...</span>
                </el-tooltip>
                <el-tooltip :effect="props.lightdarkStringReverse" trigger="click">
                    <template #content>
                        {{ task.path }}<br />GroupID: {{ task.groupId }}
                    </template>
                    <span class="filepath-text">{{ task.path }}</span>
                </el-tooltip>
                <div class="progress">
                    <el-tooltip :effect="props.lightdarkStringReverse">
                        <template #content>
                            {{ task.status == "warning" ? t('mainPage.file.calcHash') : (task.status == "primary" ?
                                t('mainPage.file.processing') : (task.status == "danger" ?
                                    t('mainPage.file.failed') : t(`mainPage.file.completed`))) }}
                            <br />
                            {{ formatBytes(task.finished) }} / {{ formatBytes(task.total) }}
                            ({{ task.finished }} / {{ task.total }})
                            <br v-if="task.message" />
                            {{ task.message }}
                        </template>
                        <el-progress :percentage="Math.floor(task.progress * 100)" :format="format" width="100"
                            :color="`var(--el-color-${task.status}`"></el-progress>
                    </el-tooltip>
                </div>
                <el-button type="danger" plain circle class="del-button" size="small" :icon="Delete"
                    @click="deleteTask(task.id)"></el-button>
            </el-card>
            <el-empty :description="t('mainPage.file.noTask')" v-if="Object.keys(tasks).length == 0" />
        </el-scrollbar>
        <template #footer>
            <span class="dialog-footer">
                <el-button @click="handleClose">{{ t('mainPage.group.close') }}</el-button>
            </span>
        </template>
    </el-dialog>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import { ElMessage } from 'element-plus';
import { Delete } from '@element-plus/icons-vue';
import stim from 'stealthimjssdk';
import { useFileTaskStore } from '../stores/fileTask'; // 导入文件任务状态管理


function formatBytes(bytes) {
    if (bytes === 0) return '0 B';

    const k = 1024;
    const sizes = ['B', 'KiB', 'MiB', 'GiB', 'TiB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    // 限制最大单位到GiB
    const index = Math.min(i, 3);

    return parseFloat((bytes / Math.pow(k, index)).toFixed(1)) + ' ' + sizes[index];
}


// i18n
const { t } = useI18n();
const fileTaskStore = useFileTaskStore(); // 初始化文件任务状态管理

const format = (percentage) => `${percentage}%`

const emit = defineEmits(['close']);

const props = defineProps({
    // 主题模式字符串 ('light' 或 'dark')，用于 el-tooltip 的 effect
    lightdarkStringReverse: {
        type: String,
        required: true,
        default: 'dark'
    },
});

// 对话框可见性
const visible = ref(false);
// 任务列表
const tasks = reactive({});
let taskIdCounter = 0;

/**
 * @description 模拟任务进度
 * @param {number} taskId - 任务ID
 */
// const simulateProgress = (taskId) => {
//     const task = tasks.find(t => t.id === taskId);
//     if (!task) return;

//     task.status = t('mainPage.file.processing');
//     const interval = setInterval(() => {
//         if (task.progress < 100) {
//             task.progress += 5;
//         } else {
//             clearInterval(interval);
//             task.status = t('mainPage.file.completed');
//         }
//     }, 200);
// };

/**
 * @description 添加上传任务
 * @param {File} file - 文件对象
 * @param {number} groupId - 群组ID
 * @param {string} hash - 文件哈希
 */
const upload = async (groupId, file = null) => {
    // if (!visible.value) {
    //     visible.value = true;
    // }
    const taskId = taskIdCounter++;
    // 打开文件对话框
    if (!file) {
        var fileObj = await new Promise((resolve) => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '*/*';
            input.multiple = false;
            input.style.display = 'none';
            document.body.appendChild(input);
            input.addEventListener('change', async (event) => {
                const file = event.target.files[0];
                document.body.removeChild(input);
                resolve(file);
            })
            input.click();
        })
        if (!fileObj) return;
        file = fileObj;
    }
    // console.log(file)
    // 获取文件名
    const fileName = file.name;
    // 获取文件大小
    const fileSize = file.size;
    const newTask = ref({
        id: taskId,
        name: fileName,
        groupId,
        hash: 'N/A',
        progress: 0,
        total: fileSize,
        finished: 0,
        status: 'warning',
        type: 'upload',
        deleted: false,
        message: "",
        localpath: file.path
    });
    tasks[taskId] = newTask;
    fileTaskStore.incrementTask(); // 增加未完成任务计数
    try {
        var ret = await stim.file.uploadFile(file, groupId, (stat) => {
            // console.log(stat);
            if (newTask.value.deleted) {
                throw new Error('Upload cancelled');
            }
            if (stat.stage_num == 0) {
                newTask.value.status = 'warning';

            } else if (stat.stage_num == 1 || stat.stage_num == 2) {
                newTask.value.status = 'primary';
            }
            newTask.value.progress = stat.progress;
            newTask.value.finished = stat.finished;
            newTask.value.total = stat.total;
        })
        if (ret.success) {
            newTask.value.hash = ret.data.hash;
            newTask.value.status = 'success';
            newTask.value.progress = 1;
            fileTaskStore.decrementTask(); // 减少未完成任务计数
        } else {
            newTask.value.status = 'danger';
            newTask.value.progress = 1;
            newTask.value.message = ret.msg;
            fileTaskStore.decrementTask(); // 减少未完成任务计数
        }
    } catch (e) {
        if (newTask.value.deleted) {
            return
        }
        newTask.value.status = 'danger';
        newTask.value.message = e.message;
        fileTaskStore.decrementTask(); // 减少未完成任务计数
    }
};

/**
 * @description 文件后缀到MIME类型的映射
 */
const mimeTypeMap = {
    'txt': 'text/plain',
    'html': 'text/html',
    'css': 'text/css',
    'js': 'application/javascript',
    'json': 'application/json',
    'xml': 'application/xml',
    'pdf': 'application/pdf',
    'zip': 'application/zip',
    'tar': 'application/x-tar',
    'gz': 'application/gzip',
    'png': 'image/png',
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'gif': 'image/gif',
    'svg': 'image/svg+xml',
    'mp3': 'audio/mpeg',
    'wav': 'audio/wav',
    'mp4': 'video/mp4',
    'mov': 'video/quicktime',
    'avi': 'video/x-msvideo',
    'doc': 'application/msword',
    'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'xls': 'application/vnd.ms-excel',
    'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'ppt': 'application/vnd.ms-powerpoint',
    'pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    // 可以根据需要添加更多类型
};

/**
 * @description 根据文件名获取文件类型选项，用于 showSaveFilePicker
 * @param {string} fileName 文件名
 * @returns {Array<FileSystemAcceptsOptions>} 文件类型选项数组
 */
const getFileTypeOptions = (fileName) => {
    const options = [];
    const parts = fileName.split('.');
    const extension = parts.length > 1 ? parts.pop().toLowerCase() : '';

    if (extension && mimeTypeMap[extension]) {
        options.push({
            description: `${extension.toUpperCase()} File`, // 例如: "TXT 文件"
            accept: {
                [mimeTypeMap[extension]]: [`.${extension}`],
            },
        });
    }

    return options;
};

/**
 * @description 添加下载任务并使用 File System Access API
 * @param {string} fileName 文件名
 * @param {number} groupId 群组ID
 * @param {string} hash 文件哈希
 */
const download = async (fileName, groupId, hash) => {

    // if (!visible.value) {
    //     visible.value = true;
    // }

    if (!window.showSaveFilePicker) {
        ElMessage.error(t('mainPage.file.fsApiNotSupported'));
        return;
    }

    // 获取文件类型选项
    const fileTypeOptions = getFileTypeOptions(fileName);

    var handle = null
    try {
        handle = await window.showSaveFilePicker({ // 将结果赋值给 handle
            suggestedName: fileName,
            types: fileTypeOptions, // 传递生成的文件类型选项
        });
    } catch (e) {
        // AbortError
        if (e.name === 'AbortError') {
            return;
        }
        ElMessage.error(t('mainPage.file.saveFailed') + `: ${e.message}`);
        throw e
    }

    const taskId = taskIdCounter++;
    const newTask = ref({
        id: taskId,
        name: fileName,
        groupId,
        hash: hash,
        progress: 0,
        total: 0,
        finished: 0,
        status: 'info',
        type: 'download',
        deleted: false,
        message: "",
        localpath: handle.name,
    })
    tasks[taskId] = newTask;
    fileTaskStore.incrementTask(); // 增加未完成任务计数

    try {

        var ret = await stim.file.downloadFile(hash, (ret) => {
            if (newTask.value.deleted) {
                throw new Error('Upload cancelled');
            }
            if (ret.stage_num == 1) {
                newTask.value.status = 'primary';
            }
            newTask.value.total = ret.total;
            newTask.value.progress = ret.progress;
            newTask.value.finished = ret.finished;
        }, handle)
        if (ret.success) {
            newTask.value.status = 'success';
            newTask.value.progress = 1;
            fileTaskStore.decrementTask(); // 减少未完成任务计数
        } else {
            newTask.value.status = 'danger';
            newTask.value.message = ret.msg;
            newTask.value.progress = 1;
            fileTaskStore.decrementTask(); // 减少未完成任务计数
        }
    } catch (error) {
        if (newTask.value.deleted) {
            return
        }
        if (error.name === 'AbortError') {
            newTask.value.status = t('mainPage.file.cancelled');
            ElMessage.info(t('mainPage.file.saveCancelled'));
        } else {
            newTask.value.status = t('mainPage.file.failed');
            ElMessage.error(t('mainPage.file.saveFailed') + `: ${error.message}`);
            throw error
        }
    }
};

function show() {
    visible.value = true;
}

// 暴露接口给父组件
defineExpose({
    upload,
    download,
    show: show,
});


const handleClose = () => {
    visible.value = false;
    setTimeout(() => {
        emit("close")
    }, 500);

};

function deleteTask(taskID) {
    // console.log(taskID, tasks[taskID])
    // 如果任务在删除时仍未完成（非成功或失败状态），则减少未完成任务计数
    if (tasks[taskID] && tasks[taskID].status !== 'success' && tasks[taskID].value.status !== 'danger') {
        fileTaskStore.decrementTask();
    }
    tasks[taskID].deleted = true;
    nextTick(() => {
        delete tasks[taskID];
    })
}

onMounted(() => {
    visible.value = false;
})
</script>


<style scoped>
.dialog-show {
    box-shadow: none;
    border: 1px solid var(--el-border-color);
    width: 70%;
    min-width: 500px;
}

.filename-text {
    position: absolute;
    left: 16px;
    max-width: calc(100% - 148px);
    top: 16px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 18px;
}

.filecard {
    margin: 0px;
    margin-bottom: 4px;
    width: calc(100% - 2px);
    height: 92px;
    position: relative;
}

.filehash-text {
    position: absolute;
    right: 38px;
    top: 16px;
    color: var(--el-text-color-secondary);
    width: 90px;
    font-size: 14px;
}

.filepath-text {
    position: absolute;
    left: 16px;
    top: 48px;
    right: 16px;
    color: var(--el-text-color-secondary);
}

.del-button {
    position: absolute;
    right: 16px;
    top: 14px;
}

.progress {
    position: absolute;
    bottom: 8px;
    left: 12px;
    right: -2px;
}
</style>
