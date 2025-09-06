
import { defineStore } from 'pinia'

export const useFileTaskStore = defineStore('fileTask', {
    state: () => ({
        unfinishedTasks: 0 // 未完成的文件任务数量
    }),
    actions: {
        incrementTask() {
            this.unfinishedTasks++
        },
        decrementTask() {
            if (this.unfinishedTasks > 0) {
                this.unfinishedTasks--
            }
        }
    },
    getters: {
        currentUnfinishedTasks: (state) => state.unfinishedTasks
    }
})
