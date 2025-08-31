import stim from 'stealthimjssdk'
import { loadi18n } from 'stealthimjssdk/src/i18n/load.mjs'
import { useSettingsStore } from '@/stores/settings'



var initmemory = ""

var inited = false

export async function init(host) {
    if (initmemory == host) return
    if (initmemory != "") {
        // 重载页面
        location.reload()
        return
    }
    initmemory = host
    inited = false
    await stim.init(host, "", "stim-%", "zh-cn")
    inited = true
}
export function changeLang() {
    const set = useSettingsStore()
    loadi18n(set.language)
}
export function checkInit() {
    return inited
}
