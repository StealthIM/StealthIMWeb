<template>
    <el-dialog v-model="visible" :title="t('mainPage.userInfo.title')" draggable :modal="false" :modal-penetrable="true"
        :lock-scroll="false" :close-on-click-modal="false" class="dialog-show"
        style="box-shadow: none; border: 1px solid var(--el-border-color); width: 50%; min-width: 300px"
        @close="handleClose">
        <el-form ref="ruleFormRef" :model="form" :rules="rules" label-width="auto">
            <el-form-item :label="t('mainPage.userInfo.username')">
                <el-input :value="form.username" disabled />
            </el-form-item>
            <el-form-item :label="t('mainPage.userInfo.nickname')" prop="nickname">
                <el-input v-model="form.nickname" />
            </el-form-item>
            <el-form-item :label="t('mainPage.userInfo.newPassword')" prop="password">
                <el-input v-model="form.password" type="password" show-password />
            </el-form-item>
            <el-form-item :label="t('mainPage.userInfo.repeatPassword')" prop="repeatPassword">
                <el-input v-model="form.repeatPassword" type="password" />
            </el-form-item>
            <el-form-item :label="t('mainPage.userInfo.email')" prop="email">
                <el-input v-model="form.email" />
            </el-form-item>
            <el-form-item :label="t('mainPage.userInfo.phone')" prop="phone">
                <el-input v-model="form.phone" />
            </el-form-item>
        </el-form>
        <template #footer>
            <span class="dialog-footer">
                <el-button @click="handleClose">{{ t('mainPage.userInfo.cancel') }}</el-button>
                <el-button type="primary" @click="handleUpdate(ruleFormRef)" :loading="isUpdating">
                    {{ t('mainPage.userInfo.save') }}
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

const { t } = useI18n()

const emit = defineEmits(['update-success', 'close']);
const ruleFormRef = ref()
const visible = ref(false);
const isUpdating = ref(false);

const form = reactive({
    username: '',
    nickname: '',
    password: '',
    repeatPassword: '',
    email: '',
    phone: ''
});

const originalData = {
    nickname: '',
    email: '',
    phone: ''
}

const validatePass = (rule, value, callback) => {
    if (value === '') {
        callback()
    } else {
        validatePasswordComplexity(rule, value, callback);
        if (form.repeatPassword !== '') {
            if (!ruleFormRef.value) return
            ruleFormRef.value.validateField('repeatPassword', () => null)
        }
        callback()
    }
}
const validatePassRepeat = (rule, value, callback) => {
    if (value !== form.password) {
        callback(new Error(t('mainPage.userInfo.passwordMismatch')))
    } else {
        callback()
    }
}

const rules = computed(() => {
    return {
        nickname: [
            { required: true, message: t('mainPage.userInfo.nicknameRequired'), trigger: 'blur' }
        ],
        password: [{ validator: validatePass, trigger: 'blur' }],
        repeatPassword: [{ validator: validatePassRepeat, trigger: 'blur' }],
        email: [
            { type: 'email', message: t('mainPage.userInfo.emailInvalid'), trigger: ['blur', 'change'] }
        ],
        phone: [
            { pattern: /^[0-9]+$/, message: t('mainPage.userInfo.phoneInvalid'), trigger: 'blur' }
        ]
    }
});


const handleClose = () => {
    visible.value = false;
    setTimeout(() => {
        emit('close');
    }, 300)

};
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

const handleUpdate = async (formEl) => {
    if (!formEl) return;
    await formEl.validate(async (valid) => {
        if (valid) {
            const payload = {};
            if (form.nickname !== originalData.nickname) {
                payload.nickname = form.nickname;
            }
            if (form.password) {
                payload.password = form.password;
            }
            if (form.email !== originalData.email) {
                payload.email = form.email;
            }
            if (form.phone !== originalData.phone) {
                payload.phone_number = form.phone;
            }

            if (Object.keys(payload).length === 0) {
                ElMessage.info(t('mainPage.userInfo.noChanges'));
                return;
            }

            isUpdating.value = true;
            try {
                const result = await stim.user.changeUserData(payload);
                if (result.success) {
                    ElMessage.success(t('mainPage.userInfo.updateSuccess'));
                    emit('update-success');
                    visible.value = false;
                } else {
                    throw new Error(result.message || t('mainPage.userInfo.updateFailed'));
                }
            } catch (error) {
                console.error('Failed to update user info:', error);
                ElMessage.error(t('mainPage.userInfo.updateFailedWithReason') + ":" + error.message);
            } finally {
                isUpdating.value = false;
            }
        }
    });
};

onMounted(async () => {
    visible.value = false;
    var ret = await stim.user.getUserInfo()
    if (!ret.success) {
        ElMessage.error(t('mainPage.userInfo.getFailedWithReason') + ": " + ret.message);
        return
    }

    const userInfo = ret.data;
    form.username = userInfo.username;
    form.nickname = userInfo.nickname;
    form.email = userInfo.email;
    form.phone = userInfo.phone_number;

    originalData.nickname = userInfo.nickname;
    originalData.email = userInfo.email;
    originalData.phone = userInfo.phone_number;

    visible.value = true
})

</script>

<style scoped>
.dialog-show {
    box-shadow: none;
    border: 1px solid var(--el-border-color);
    width: 50%;
    min-width: 300px;
}
</style>
