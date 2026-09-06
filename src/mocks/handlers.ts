import { http, HttpResponse } from 'msw'

export const handlers = [
    http.post('/api/login', async ({ request }) => {
        const body = await request.json() as { email: string; password: string }

        if (body.email === 'test@test.com' && body.password === 'password123') {
            return HttpResponse.json({ 
                token: 'fake-jwt-token', 
                user: { id: 1, name: 'Timur' }
            })
        }

        return HttpResponse.json(
            { 
                message: 'The given data was invalid', 
                errors: { 
                    email: ['These credendials do not match our records.'] 
                } 
            }, { status: 422 }
        )
    }),

    http.get('/tasks', () => {
        return HttpResponse.json([
            { "id": 1, "title": "Настроить проект", "status": "done", "priority": "low" },
            { "id": 2, "title": "Сделать компонент TaskCard", "status": "in-progress", "priority": "high" },
            { "id": 3, "title": "Подключить Pinia", "status": "todo", "priority": "medium" }
        ])
    })
]