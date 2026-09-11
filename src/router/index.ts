import { useAuthStore } from '@/stores/useAuthStore'
import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
    { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue') },
    {
        path: '/',
        name: 'task-list',
        component: () => import('@/views/TaskListView.vue'),
        meta: { requiresAuth: true },
    },
    {
        path: '/tasks/:id',
        name: 'task-detail',
        component: () => import('@/views/TaskDetailView.vue'),
        meta: { requiresAuth: true },
    },
    {
        path: '/:pathMatch(.*)*',
        name: 'not-found',
        component: () => import('@/views/NotFoundView.vue'),
    },
]

const router = createRouter({
    history: createWebHistory(),
    routes,
})

router.beforeEach((to) => {
    const authStore = useAuthStore()
    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
        return { name: 'login' }
    }
})

export default router
