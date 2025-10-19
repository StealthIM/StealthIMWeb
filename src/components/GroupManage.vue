<template>
    <div class="group-manage-container" v-loading="loading">
        <!-- 群组信息管理 -->
        <el-card shadow="never" style="height: 250px;">
            <template #header>
                <div class="card-header">
                    <span>{{ $t('groupManage.groupInfo') }}</span>
                </div>
            </template>
            <el-form :model="groupForm" label-width="100px" style="max-width: 500px">
                <el-form-item :label="$t('groupManage.groupName')">
                    <el-input v-model="groupForm.name" :placeholder="$t('groupManage.groupNamePlaceholder')"
                        :disabled="!showManagerFunc"></el-input>
                </el-form-item>
                <el-form-item :label="$t('groupManage.groupPassword')" v-if="showManagerFunc">
                    <el-input v-model="groupForm.password" type="password" show-password
                        :placeholder="$t('groupManage.groupPasswordPlaceholder')"></el-input>
                </el-form-item>
                <el-form-item v-if="showManagerFunc">
                    <el-button type="primary" @click="handleSaveChanges" :loading="grpLoading">{{
                        $t('groupManage.saveChanges')
                    }}</el-button>
                </el-form-item>
            </el-form>
        </el-card>

        <!-- 成员管理 -->
        <el-card shadow="never" class="member-card" style="height: calc(100% - 274px);">
            <template #header>
                <div class="card-header">
                    <span>{{ $t('groupManage.memberManagement') }}({{ members.length }})</span>
                    <el-button type="success" @click="inviteDialogVisible = true" :loading="usrLoading"
                        v-if="showManagerFunc">{{
                            $t('groupManage.inviteMember')
                        }}</el-button>
                </div>
            </template>
            <div class="mem-contain">
                <el-table :data="members" style="width: 100%;position: relative !important; overflow:hidden !important;"
                    height="100%">
                    <!-- <el-table-column prop="name" :label="$t('groupManage.table.username')" width="180" /> -->
                    <el-table-column prop="name" :label="$t('groupManage.table.nickname')" min-width="180">
                        <template #default="scope">
                            {{ getNickname(scope.row.name) }}
                            <el-tag
                                :type="scope.row.type === 2 ? 'warning' : (scope.row.type === 1 ? 'primary' : 'info')"
                                v-if="scope.row.type > 0">
                                {{ scope.row.type === 2 ? $t('groupManage.table.roleAdmin') : (scope.row.type === 1
                                    ?
                                    $t('groupManage.table.roleManager') : $t('groupManage.table.roleMember')) }}
                            </el-tag>
                        </template>
                    </el-table-column>
                    <el-table-column :label="$t('groupManage.table.actions')" width="220">
                        <template #default="scope">
                            <el-button size="small" type="primary"
                                @click="handleUpdateMemberRole(scope.row.name, scope.row.type === 1 ? 0 : 1)"
                                v-if="showAdminFunc && scope.row.type !== 2" :loading="usrLoading">
                                {{ scope.row.type == 1 ? $t('groupManage.table.setAsMember') :
                                    $t('groupManage.table.setAsAdmin') }}
                            </el-button>
                            <el-button size="small" type="danger" @click="handleRemoveMember(scope.row.name)"
                                v-if="(showManagerFunc && scope.row.type !== 2) || scope.row.name === props.username"
                                :loading="usrLoading">
                                {{ scope.row.name === props.username ? $t('groupManage.table.removeMyself') :
                                    $t('groupManage.table.removeMember') }}
                            </el-button>
                        </template>
                    </el-table-column>
                </el-table>
            </div>
        </el-card>

        <!-- 邀请成员对话框 -->
        <el-dialog v-model="inviteDialogVisible" :title="$t('groupManage.inviteDialog.title')" draggable :modal="false"
            :modal-penetrable="true" :lock-scroll="false" :close-on-click-modal="false" class="dialog-show"
            style="box-shadow: none; border: 1px solid var(--el-border-color); width: 50%; min-width: 300px">
            <el-input v-model="inviteUsername" :placeholder="$t('groupManage.inviteDialog.placeholder')"
                @keyup.enter="handleInviteMember"></el-input>
            <template #footer>
                <span class="dialog-footer">
                    <el-button @click="inviteDialogVisible = false">{{ $t('groupManage.inviteDialog.cancel')
                    }}</el-button>
                    <el-button type="primary" @click="handleInviteMember">{{ $t('groupManage.inviteDialog.confirm')
                    }}</el-button>
                </span>
            </template>
        </el-dialog>
    </div>
</template>

<script setup>
import { ref, reactive, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import stim from 'stealthimjssdk';
import { getNickname } from './getDataCache';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

var originName = ""

// 定义组件接收的props
const props = defineProps({
    groupId: {
        type: String,
        required: true,
    },
    username: {
        type: String,
        required: true,
    },
});

// 加载状态
const loading = ref(false);
// 群信息表单
const groupForm = reactive({
    name: '',
    password: '*********************',
});
// 群成员列表
const members = ref([]);
// 邀请成员对话框可见性
const inviteDialogVisible = ref(false);
// 待邀请的用户名
const inviteUsername = ref('');

const showManagerFunc = ref(false);
const showAdminFunc = ref(false);

const usrLoading = ref(false);
const grpLoading = ref(false);


/**
 * @description 获取群组详细信息，包括群名和成员列表
 */
const fetchGroupData = async () => {
    if (!props.groupId) return; // 如果groupId为空，则不执行
    loading.value = true; // 开始加载
    try {
        const info = await stim.group.getGroupInfo(Number(props.groupId));
        const infoPub = await stim.group.getGroupPublicInfo(Number(props.groupId));
        if (!info.success) {
            throw new Error(info.msg);
        }
        if (!infoPub.success) {
            throw new Error(info.msg);
        }
        if (info) {
            groupForm.name = infoPub.data.name; // 更新表单中的群名
            originName = infoPub.data.name;
            members.value = info.data || []; // 更新成员列表
            // 遍历
            members.value.forEach((member) => {
                if (member.name === props.username) {
                    if (member.type === 1) {
                        showManagerFunc.value = true;
                    }
                    if (member.type === 2) {
                        showAdminFunc.value = true;
                        showManagerFunc.value = true;
                    }
                }
            })
            // console.log('Group info:', info);
        }
    } catch (error) {
        ElMessage.error(t('groupManage.messages.fetchInfoFailed') + ": " + error.message);
        console.error('Failed to fetch group info:', error);
    } finally {
        loading.value = false; // 结束加载
    }
};

/**
 * @description 处理保存群信息（名称、密码）更改的操作
 */
const handleSaveChanges = async () => {
    if (!groupForm.name.trim()) {
        ElMessage.warning(t('groupManage.messages.groupNameRequired'));
        return;
    }
    grpLoading.value = true;

    // 构造更新负载
    const updatePayload = {};
    if (groupForm.name != originName) {
        updatePayload.name = groupForm.name
    }
    if (groupForm.password != '*********************') {
        updatePayload.password = groupForm.password;
    }

    try {
        var ret = await stim.group.changeGroupData(Number(props.groupId), updatePayload);
        if (!ret.success) {
            throw new Error(ret.msg);
        }
        ElMessage.success(t('groupManage.messages.updateSuccess'));
        groupForm.password = '*********************'; // 提交后清空密码字段
        // 重新获取数据以确认更改
        await fetchGroupData();
    } catch (error) {
        ElMessage.error(t('groupManage.messages.updateFailed') + ": " + error.message);
    } finally {
        grpLoading.value = false;
    }
};

/**
 * @description 处理邀请新成员的操作
 */
const handleInviteMember = async () => {
    if (!inviteUsername.value.trim()) {
        ElMessage.warning(t('groupManage.messages.usernameRequired'));
        return;
    }
    usrLoading.value = true;
    try {
        var ret = await stim.group.inviteToGroup(Number(props.groupId), inviteUsername.value);
        if (!ret.success) {
            throw new Error(ret.msg);
        }
        ElMessage.success(t('groupManage.messages.inviteSuccess') + "\"" + inviteUsername.value + "\"" + t('groupManage.messages.inviteSuccessEnd'));
        inviteDialogVisible.value = false; // 关闭对话框
        inviteUsername.value = ''; // 清空输入框
        await fetchGroupData(); // 刷新成员列表
    } catch (error) {
        ElMessage.error(t('groupManage.messages.inviteFailed') + ": " + error.message);
    } finally {
        usrLoading.value = false;
    }
};

/**
 * @description 处理踢出成员的操作
 * @param {string} username - 要移除的成员ID
 */
const handleRemoveMember = async (username) => {
    usrLoading.value = true;
    try {
        // 二次确认
        await ElMessageBox.confirm(
            t('groupManage.messages.removeConfirm.text'),
            t('groupManage.messages.removeConfirm.title'),
            {
                confirmButtonText: t('groupManage.messages.removeConfirm.confirmButton'),
                cancelButtonText: t('groupManage.messages.removeConfirm.cancelButton'),
                type: 'warning',
            }
        );
        // 执行踢人操作
        var ret = await stim.group.kickUser(Number(props.groupId), username);
        if (!ret.success) {
            throw new Error(ret.msg);
        }
        ElMessage.success(t('groupManage.messages.removeSuccess'));
        await fetchGroupData(); // 刷新成员列表
    } catch (error) {
        // 如果用户点击取消，ElMessageBox会抛出一个 'cancel' 的 error，我们在此处捕获但不提示
        if (error !== 'cancel') {
            ElMessage.error(t('groupManage.messages.actionFailed') + ": " + (error.message || t('groupManage.messages.unknownError')));
        }
    } finally {
        usrLoading.value = false;
    }
};

/**
 * @description 处理更新成员角色的操作
 * @param {string} username - 成员ID
 * @param {string} newRole - 新角色
 */
const handleUpdateMemberRole = async (username, newRole) => {
    usrLoading.value = true;
    try {
        var ret = await stim.group.setUserLevel(Number(props.groupId), username, newRole);
        if (!ret.success) {
            throw new Error(ret.msg);
        }
        ElMessage.success(t('groupManage.messages.roleUpdateSuccess'));
        await fetchGroupData(); // 刷新成员列表
    } catch (error) {
        ElMessage.error(t('groupManage.messages.roleUpdateFailed') + ": " + error.message);
    } finally {
        usrLoading.value = false;
    }
};

// 监听groupId的变化，当它发生变化时重新获取数据
// immediate: true 确保组件首次加载时也会立即执行
watch(
    () => props.groupId,
    (newVal) => {
        if (newVal) {
            fetchGroupData();
        } else {
            // 如果groupId变为空，清空数据
            groupForm.name = '';
            groupForm.password = '';
            members.value = [];
        }
    },
    { immediate: true }
);
</script>

<style scoped>
.group-manage-container {
    position: absolute;
    left: 8px;
    right: 8px;
    top: 64px;
    bottom: 8px;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.member-card {
    margin-top: 20px;
}

.dialog-show {
    box-shadow: none;
    border: 1px solid var(--el-border-color);
    width: 50%;
    min-width: 300px;
}

.mem-contain {
    overflow: hidden;
    position: absolute;
    top: 342px;
    left: 1px;
    right: 1px;
    bottom: 0px;
    border-radius: 4px;
}
</style>
