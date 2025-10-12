import stim from 'stealthimjssdk'
import { useSettingsStore } from './stores/settings.js'

export function registerDebugTools() {
    console.info("Use 'devhelp' to get debug tools help")

    var setstore = useSettingsStore()
    window.stim = stim // 调试方便
    window.devmode = function () {
        setstore.setDev('true')
    }
    window.nodevmode = function () {
        setstore.setDev('false')
    }
    window.cls = function () { console.clear() }
    Object.defineProperty(window, 'cls', {
        get() {
            console.clear()
            return 'Cleaned.'
        },
        configurable: true
    })
    window.devhelp = function () { }
    Object.defineProperty(window, 'devhelp', {
        get() {
            console.clear()
            console.log(`==== StealthIM Web Debug Helper ====
- stim          StealthIMJSSDK Object
- [no]devmode() Toggle develop mode
- cls           Alias for console.clear()
`)
            return null
        },
        configurable: true
    })
}
