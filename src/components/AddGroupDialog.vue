<template>
    <!-- 加入群组对话框 -->
    <el-dialog v-model="visible" :title="t('mainPage.group.joinGroupTitle')" draggable :modal="false"
        :modal-penetrable="true" :lock-scroll="false" :close-on-click-modal="false" class="dialog-show"
        style="box-shadow: none; border: 1px solid var(--el-border-color); width: 50%; min-width: 300px"
        @close="handleClose">
        <!-- 加入群组表单 -->
        <el-form ref="ruleFormRef" :model="form" :rules="rules" label-width="auto">
            <!-- 群号输入框 -->
            <el-form-item :label="t('mainPage.group.groupId')" prop="groupId">
                <el-input v-model.number="form.groupId" />
            </el-form-item>
            <!-- 密码输入框 -->
            <el-form-item :label="t('mainPage.group.password')" prop="password">
                <el-input v-model="form.password" type="password" show-password />
            </el-form-item>
        </el-form>
        <!-- 对话框底部按钮 -->
        <template #footer>
            <span class="dialog-footer">
                <el-button @click="handleClose">{{ t('mainPage.group.cancel') }}</el-button>
                <el-button type="primary" @click="handleJoinGroup(ruleFormRef)" :loading="isJoining">
                    {{ t('mainPage.group.join') }}
                </el-button>
            </span>
        </template>
    </el-dialog>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { ElMessage } from 'element-plus';
import stim from 'stealthimjssdk';

// 获取 i18n 翻译函数
const { t } = useI18n();

// 定义组件发射的事件
const emit = defineEmits(['join-success', 'close']);

// 模板引用
const ruleFormRef = ref();
const visible = ref(true); // 控制对话框的显示与隐藏
const isJoining = ref(false); // 控制加入按钮的加载状态

// 用于加入群组的响应式表单数据
const form = reactive({
    groupId: null, // 群号
    password: '',  // 群密码
});

// 表单验证规则
const rules = computed(() => {
    return {
        groupId: [
            { required: true, message: t('mainPage.group.groupIdRequired'), trigger: 'blur' },
            {
                validator: (rule, value, callback) => {
                    if (!value) {
                        // 如果值为空，让 required 规则处理
                        return callback();
                    }
                    const num = Number(value);
                    // 验证必须是数字，并且在32位有符号整数范围内
                    if (!/^[1-9]\d*$/.test(String(value)) || !Number.isInteger(num) || num > 2147483647) {
                        callback(new Error(t('mainPage.group.groupIdInvalid')));
                    } else {
                        callback();
                    }
                },
                trigger: 'blur'
            }
        ],
        password: [
            // 密码为非必填项，但有最大长度限制
            { max: 50, message: t('mainPage.group.passwordMaxLength'), trigger: 'blur' }
        ]
    };
});

/**
 * @description 处理对话框关闭事件。
 * 向父组件发射 'close' 事件。
 */
const handleClose = () => {
    visible.value = false;
    setTimeout(() => {
        emit('close');
    }, 300); // 延迟执行以等待关闭动画完成
};

/**
 * @description 处理加入群组的逻辑。
 * 验证表单，并调用 SDK 加入群组。
 * @param {object} formEl - 表单元素实例。
 */
const handleJoinGroup = async (formEl) => {
    if (!formEl) return;
    await formEl.validate(async (valid) => {
        if (valid) {
            isJoining.value = true;
            try {
                // 调用 SDK 的加群方法 (这是一个假设的函数)
                // @ts-ignore
                const result = await stim.group.joinGroup(form.groupId, form.password);
                if (result.success) {
                    ElMessage.success(t('mainPage.group.joinSuccess'));
                    emit('join-success'); // 通知父组件成功
                    handleClose(); // 成功后关闭对话框
                } else {
                    // 如果 SDK 调用不成功，则抛出错误
                    throw new Error(result.message || t('mainPage.group.joinFailed'));
                }
            } catch (error) {
                ElMessage.error(t('mainPage.group.joinFailedWithReason') + ":" + error.message);
            } finally {
                isJoining.value = false; // 重置加载状态
            }
        }
    });
};

/**
 * @description 组件挂载时的生命周期钩子。
 * 此处保持为空，因为对话框的显示由父组件控制。
 */
onMounted(() => {
    // 组件已准备好，但其可见性由父组件通过 v-if 或 props 控制
    // 加入群组不需要在此处进行初始数据获取。
});

</script>

<style scoped>
.dialog-show {
    box-shadow: none;
    border: 1px solid var(--el-border-color);
    width: 50%;
    min-width: 300px;
}
</style>
