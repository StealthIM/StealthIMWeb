import { defineStore } from 'pinia'

export const useSettingsStore = defineStore('settings', {
    state: () => ({
        language: localStorage.getItem('language') || 'zh-cn',
        theme: localStorage.getItem('theme') || 'light',
        servers: JSON.parse(localStorage.getItem('servers')) || [],
        devmode: localStorage.getItem('dev') || 'true',
    }),
    actions: {
        setLanguage(lang) {
            this.language = lang
            localStorage.setItem('language', lang)
        },
        setTheme(theme) {
            this.theme = theme
            localStorage.setItem('theme', theme)
            document.documentElement.setAttribute('data-theme', theme)
        },
        setServers(servers) {
            this.servers = servers
            localStorage.setItem('servers', JSON.stringify(servers))
        },
        setDev(dev_mode) {
            this.devmode = dev_mode
            localStorage.setItem('dev', dev_mode)
        }
    },
    getters: {
        currentLanguage: (state) => state.language,
        currentTheme: (state) => state.theme,
        currentServers: (state) => state.servers,
        currentDev: (state) => state.devmode == 'true'
    }
})
