import { createRouter, createWebHashHistory } from "vue-router";

import { init } from '../srv/srv'

const routes = [
    {
        path: "/",
        name: "Main",
        component: () => import("../pages/mainPage.vue"),
    },
    {
        path: "/servers",
        name: "ChooseServer",
        component: () => import("../pages/chooseServer.vue"),
    },
    {
        path: "/login",
        name: "Login",
        component: () => import("../pages/userLogin.vue"),
    }
]

const router = createRouter({
    history: createWebHashHistory(),
    routes,
})

router.beforeEach((to, from, next) => {
    const { s } = to.query;

    if (to.path === '/servers' && s) {
        next({
            "path": "/",
            "query": {
                "s": s
            }
        });
        return;
    }

    if (to.path === '/servers') {
        next();
        return;
    }

    if (!s) {
        next({ path: '/servers' });
        return;
    }

    init(s)

    // 放行导航
    next();
});

export default router;
