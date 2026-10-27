import { createApp } from 'vue'
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query'

export function withSetup<T>(
    composable: () => T,
    queryClient?: QueryClient,    
): [T, ReturnType<typeof createApp>] {

    let result!: T

    const app = createApp({
        setup() {
            result = composable()
            return () => {}
        },
    })

    const client =
        queryClient ?? 
        new QueryClient({
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
        },
    })

    app.use(VueQueryPlugin, { queryClient: client })
    app.mount(document.createElement('div'))

    return [result, app]
}