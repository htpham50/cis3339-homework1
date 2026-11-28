import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './styles.css'

// Mount the app with shared state, page routing, and global styles.
createApp(App).use(createPinia()).use(router).mount('#app')
