<template>
    <el-scrollbar ref="parentRef" style="height: 100%; width: 100%; overflow-y: auto; contain: strict"
        @scroll="barScroll">
        <div :style="{
            height: `${totalSize}px`,
            width: '100%',
            position: 'relative',
        }">
            <div :style="{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                transform: `translateY(${virtualRows[0]?.start ?? 0}px)`,
            }">
                <!-- <div v-for="virtualRow in virtualRows" :key="Number(virtualRow.key)" :data-index="virtualRow.index"
                    :ref="measureElement">
                    <div style="padding: 10px 0">
                        <div>Row {{ virtualRow.index }}</div>
                        <div>{{ fullMessages[virtualRow.index] }}</div>
                    </div>
                </div> -->
                <chat-message v-for="virtualItem in virtualRows" :key="fullMessages[virtualItem.index]?.id"
                    :nickname="fullMessages[virtualItem.index]?.sender"
                    :content="fullMessages[virtualItem.index]?.content"
                    :is-self="fullMessages[virtualItem.index]?.isSelf"
                    :timestamp="fullMessages[virtualItem.index]?.timestamp"
                    :type="fullMessages[virtualItem.index]?.type" :hash="fullMessages[virtualItem.index]?.fileHash"
                    :data-index="virtualItem.index" :ref="measureElement"
                    @download-file="(name, hash) => { emit('downloadFile', name, hash) }"
                    @update:height="(height) => handleHeightUpdate(virtualItem.index, height)">
                </chat-message>
            </div>
        </div>
    </el-scrollbar>
    <!-- </div> -->
</template>

<script setup>
import ChatMessage from '@/components/ChatMessage.vue';
import { ref, computed, onMounted, nextTick } from 'vue'
import { useVirtualizer } from '@tanstack/vue-virtual'

const emit = defineEmits(['downloadFile']);
const fullMessages = ref([])

const parentRef = ref(null)

const TOP_PADDING = ref(64);    // 顶部空隙
const BOTTOM_PADDING = ref(190); // 底部空隙

// 添加动态高度估计函数
const estimateSize = () => {
    // 默认估计高度，实际高度会在measureElement中更新
    return 80
}

const rowVirtualizer = useVirtualizer(
    computed(() => {
        return {
            count: fullMessages.value.length,
            getScrollElement: () => parentRef.value?.wrapRef,
            estimateSize: estimateSize,
            paddingStart: TOP_PADDING.value,
            paddingEnd: BOTTOM_PADDING.value,
            overscan: 20 // 增加overscan减少滚动时的闪烁
        }
    })
)

const virtualRows = computed(() => rowVirtualizer.value.getVirtualItems())

const totalSize = computed(() => rowVirtualizer.value.getTotalSize())


var atBottom = true
// 处理ChatMessage高度更新
const handleHeightUpdate = (val, el) => {
    // 重新计算虚拟滚动范围
    rowVirtualizer.value.measureElement(el)
    rowVirtualizer.value.calculateRange()
    // 滚动到底部
    nextTick(() => {
        if (atBottom) {
            parentRef.value?.wrapRef?.scrollTo({
                top: totalSize.value - parentRef.value?.wrapRef?.clientHeight
            })
        }
    })
    // 判断是否滚动到底部
    // const scrollElement = parentRef.value?.wrapRef;
    // if (!scrollElement) {
    //     return;
    // }
    // console.log(scrollElement.scrollHeight, scrollElement.scrollTop, scrollElement.clientHeight)
    // const isAtBottom = scrollElement.scrollTop + scrollElement.clientHeight >= scrollElement.scrollHeight - 10;
    // if (isAtBottom) {
    //     // 获取原始高度
    //     var originalHeight = heightCache.get(val);
    //     // 找不到使用默认
    //     if (originalHeight == undefined) {
    //         originalHeight = estimateSize();
    //     }
    //     // 计算差值
    //     var diff = measureElement(el) - originalHeight;
    //     // 滚动到底部
    //     scrollElement.scrollTop += diff;
    // }
}

// 元素高度测量函数
const measureElement = (el) => {
    if (!el) return;

    // 如果是 Vue 组件实例，获取其根 DOM 元素
    const domElement = el.$el || el;
    rowVirtualizer.value.measureElement(domElement);
}

// 最老的消息 ID
const oldestMsgId = ref(-1);

// 二分查找函数，找到第一个大于等于目标ID的位置
function findInsertPosition(arr, targetId) {
    let left = 0;
    let right = arr.length - 1;

    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        if (arr[mid].id === targetId) {
            return mid; // 找到相同ID，返回该位置
        } else if (arr[mid].id < targetId) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    return left; // 返回应该插入的位置
}

// Expose
function addNewMsgs(msgs) {
    for (let msg of msgs) {
        const id = msg.id;

        // 使用二分查找确定插入位置
        const insertIndex = findInsertPosition(fullMessages.value, id);
        const found = insertIndex < fullMessages.value.length && fullMessages.value[insertIndex].id === id;

        if (found) {
            // 替换现有消息
            fullMessages.value[insertIndex] = msg;
        } else {
            // 在正确位置插入新消息
            fullMessages.value.splice(insertIndex, 0, msg);
        }

        // 更新oldestMsgId
        if (oldestMsgId.value === -1 || id < oldestMsgId.value) {
            oldestMsgId.value = id;
        }
    }


    // 不需要手动调用 measure()，因为 measureElement 会自动处理
}

defineExpose({
    addNewMsgs,
})

const needLoad = ref(true);
const loadingMsg = ref(false);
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
async function handleLoadHistory() {
    if (!needLoad.value) { // 无需加载，最后一条消息
        return;
    }

    // 锁
    if (loadingMsg.value) {
        return;
    }
    loadingMsg.value = true;

    const messages = await props.loadHistory(oldestMsgId.value);
    // console.log("xxxx", oldestMsgId.value, messages)
    if (messages.length > 0) {
        const oldestMsgId = messages[messages.length - 1].id;
        addNewMsgs(messages);

        // nextTick(() => {
        //     if (scrollobj) {
        //         var newScrollHeight = scrollobj.scrollHeight
        //         console.log(oldScrollHeight, newScrollHeight)
        //         scrollobj.scrollTop += newScrollHeight - oldScrollHeight
        //     }
        // })
        // 获取老消息ID
        setTimeout(() => {
            // 找出 oldestMsgId 的 index
            const index = fullMessages.value.findIndex(msg => msg.id === oldestMsgId);
            // 调用虚拟滚动条滚动到元素
            rowVirtualizer.value.scrollToIndex(index, { align: 'start' })
        }, 0)
        // console.log("yyyy", fullMessages.value)
    } else {
        needLoad.value = false;
    }

    // 解锁
    loadingMsg.value = false;
}

// 添加滚动到顶部时触发加载的功能
// const handleScroll = async () => {
//     const scrollElement = parentRef.value?.wrapRef;
//     if (!scrollElement || loadingMsg.value || !needLoad.value) {
//         return;
//     }

//     // 检查是否滚动到顶部附近（距离顶部50px以内）
//     const scrollTop = scrollElement.scrollTop;
//     if (scrollTop <= 50) {
//         // 记录当前滚动位置和虚拟滚动状态
//         const currentVirtualStart = virtualRows.value[0]?.start || 0;
//         const currentScrollTop = scrollTop;

//         // 加载历史消息
//         await handleLoadHistory();

//         // 加载完成后，调整滚动位置以保持视图稳定
//         nextTick(() => {
//             if (scrollElement) {
//                 // 计算新的虚拟滚动起始位置
//                 const newVirtualStart = virtualRows.value[0]?.start || 0;
//                 const scrollOffset = newVirtualStart - currentVirtualStart;

//                 // 设置滚动位置，保持相对位置不变
//                 scrollElement.scrollTop = currentScrollTop + scrollOffset;
//             }
//         });
//     }
// };

// 监听滚动事件
onMounted(() => {
    // 初始加载历史消息
    handleLoadHistory();
    atBottom = true
});

var forceScroll = true
var loadTimeout = false

async function barScroll() {
    // console.log(event)
    // 判断是否到底部

    var scroll = parentRef.value?.wrapRef;
    if (!scroll) {
        return;
    }
    var newAtBottom = scroll.scrollTop + scroll.clientHeight >= scroll.scrollHeight - 1;
    if (atBottom && !newAtBottom && forceScroll) {
        scroll.scrollTo({
            top: totalSize.value - scroll.clientHeight
        })
        forceScroll = false
        setTimeout(() => {
            loadTimeout = true
        }, 100)
    } else if (!forceScroll && loadTimeout) {
        const scrollTop = scroll.scrollTop;
        if (scrollTop <= 3 && scroll.scrollHeight >= scroll.clientHeight) {
            //     // 记录当前滚动位置和虚拟滚动状态
            const currentVirtualStart = virtualRows.value[0]?.start || 0;
            const currentScrollTop = scrollTop;
            console.log(currentVirtualStart, currentScrollTop)

            //     // 加载历史消息
            handleLoadHistory();

            //     // // 加载完成后，调整滚动位置以保持视图稳定
            //     // nextTick(() => {
            //     //     if (scroll) {
            //     //         // 计算新的虚拟滚动起始位置
            //     //         const newVirtualStart = virtualRows.value[0]?.start || 0;
            //     //         const scrollOffset = newVirtualStart - currentVirtualStart;

            //     //         // 设置滚动位置，保持相对位置不变
            //     //         scroll.scrollTop = currentScrollTop + scrollOffset;
            //     //     }
            //     // });
        }
    }
    atBottom = newAtBottom;
}

</script>
