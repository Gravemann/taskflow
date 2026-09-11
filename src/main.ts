import { createApp } from 'vue'
import pinia from '@/plugins/pinia.ts'
import App from '@/App.vue'
import router from '@/router'
import 'vue-virtual-scroller/dist/vue-virtual-scroller.css'

const app = createApp(App)
app.use(pinia)
app.use(router)
app.mount('#app')
