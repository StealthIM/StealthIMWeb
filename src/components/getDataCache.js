import { ref } from 'vue';
import stim from 'stealthimjssdk'

// ===== 昵称 =====

var nickNames = {}

var getNameQueue = []

export async function getNamesTask() {
    while (true) {
        await new Promise((resolve) => {
            setTimeout(() => {
                resolve()
            })
        }, 100)
        if (getNameQueue.length > 0) {
            var username = getNameQueue.shift()
            var nickname = await stim.user.getUserNickname(username)
            nickNames[username].value = nickname
        } else {
            await new Promise((resolve) => {
                setTimeout(() => {
                    resolve()
                })
            }, 1000)
        }
    }
}

export function getNickname(username) {
    if (nickNames[username] == undefined) {
        nickNames[username] = ref(username + "*")
        getNameQueue.push(username)
    }
    return nickNames[username]
}


// ===== 文件大小 =====
var fileSizes = {}

async function getFilesizeTask(hash) {
    await new Promise(resolve => setTimeout(resolve, 500));
    var ret = await stim.file.getFileInfo(hash)
    if (!ret.success) {
        fileSizes[hash].value = "Unknown size"
        return
    }
    let bytes = ret.data.size;
    // 确保 bytes 是 BigInt 类型
    if (typeof bytes !== 'bigint') {
        bytes = BigInt(bytes);
    }

    if (bytes === 0n) {
        fileSizes[hash].value = '0 B';
        return;
    }

    const k = 1024n; // 使用 BigInt
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']; // 增加更多单位以支持更大的文件

    let i = 0;
    let tempBytes = bytes; // 用于循环计算单位

    // 循环找到合适的单位
    while (tempBytes >= k && i < sizes.length - 1) {
        tempBytes /= k;
        i++;
    }

    // 为了保留两位小数，我们将原始字节数乘以 100，然后进行 BigInt 除法
    const multipliedBytes = bytes * 100n;
    let divisor = 1n;
    for (let j = 0; j < i; j++) {
        divisor *= k;
    }

    // 计算整数部分和小数部分
    const finalValueTimes100 = multipliedBytes / divisor;
    const integerPart = finalValueTimes100 / 100n;
    const decimalPart = (finalValueTimes100 % 100n).toString().padStart(2, '0');

    fileSizes[hash].value = `${integerPart}.${decimalPart} ${sizes[i]}`;
}

export function getSize(hash) {
    if (fileSizes[hash] == undefined) {
        fileSizes[hash] = ref("Loading...")
        getFilesizeTask(hash)
    }
    return fileSizes[hash]
}
