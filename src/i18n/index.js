import { createI18n } from 'vue-i18n';

// 导入语言文件
import enUs from '../locales/en-us.json';
import zhCn from '../locales/zh-cn.json';

const messages = {
    'en-us': enUs,
    'zh-cn': zhCn
};

// 尝试从 localStorage 读取用户偏好语言，如果没有则默认为中文
const savedLocale = localStorage.getItem('user-locale') || 'zh-cn';

const i18n = createI18n({
    legacy: false, // 推荐设置为 false
    locale: savedLocale, // 默认语言
    fallbackLocale: 'en-us', // 当当前语言缺少翻译时，回退到此语言
    messages: messages,
    globalInjection: true, // 使 $t 等在所有组件中可用

    // 日期时间格式化配置
    datetimeFormats: {
        'en-us': {
            short: { year: 'numeric', month: 'short', day: 'numeric' },
            long: { year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: 'numeric' }
        },
        'zh-cn': {
            short: { year: 'numeric', month: 'short', day: 'numeric' },
            long: { year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: 'numeric', hour12: false }
        }
    },

    // 数字格式化配置
    numberFormats: {
        'en-us': {
            currency: { style: 'currency', currency: 'USD', notation: 'standard' }
        },
        'zh-cn': {
            currency: { style: 'currency', currency: 'CNY', notation: 'standard' }
        }
    },

    // 处理缺失翻译的钩子
    missing: (locale, key) => {
        console.warn(`[i18n] Missing translation for key: ${key} in locale: ${locale}`);
        return `[${key}]`; // 返回一个默认值
    }
});

export default i18n;
