import stim from 'stealthimjssdk'
import { loadi18n } from 'stealthimjssdk/src/i18n/load.mjs'
import { useSettingsStore } from '@/stores/settings'



var initmemory = ""

var inited = false

export async function init(host) {
    console.log("db init start")
    if (initmemory == host) return
    if (initmemory != "") {
        // 重载页面
        location.reload()
        return
    }
    initmemory = host
    inited = false
    console.log("db init stim")
    await stim.init(host, "", "stim-%", "zh-cn")
    console.log("db init end")
    inited = true
}
export function changeLang() {
    const set = useSettingsStore()
    loadi18n(set.language)
}
export function checkInit() {
    return inited
}
