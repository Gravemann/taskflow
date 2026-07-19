import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'task-list', component: () => import('@/views/TaskListView.vue') },
  { path: '/tasks/:id', name: 'task-detail', component: () => import('@/views/TaskDetailView.vue') },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue') }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router