import { createApp } from 'vue'
import pinia from '@/plugins/pinia.ts'
import App from '@/App.vue'
import router from '@/router'
import 'vue-virtual-scroller/dist/vue-virtual-scroller.css'
import { i18n } from '@/plugins/i18n'

const app = createApp(App)
app.use(pinia)
app.use(router)
app.use(i18n)
app.mount('#app')
