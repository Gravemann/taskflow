import jsonServer from 'json-server'
import { WebSocket, WebSocketServer } from 'ws'

const server = jsonServer.create()

const BROADCAST_EVENTS = {
    boards: 'board',
    lists: 'list',
    tasks: 'task'
}

const router = jsonServer.router('db.json')
router.render = (req, res) => {

    const resource = Object.keys(BROADCAST_EVENTS).find((r) => req.path.startsWith(`/${r}`))
    if (resource && ['POST', 'DELETE', 'PATCH'].includes(req.method)) {
        const entity = BROADCAST_EVENTS[resource]
        const action = { POST: 'created', PATCH: 'updated', DELETE: 'deleted' }[req.method]
        const id = Number(req.path.split('/').filter(Boolean).pop())
        broadcast({ 
            type: `${entity}:${action}`, 
            payload: req.method === 'DELETE' ? { id } : res.locals.data 
        })
    }
    res.jsonp(res.locals.data)
}

const middlewares = jsonServer.defaults()

server.use(middlewares)
server.use(jsonServer.bodyParser)

server.post('/login', (req, res) => {
    const { email, password } = req.body

    if (email === 'test@test.com' && password === 'password123') {
        return res.status(200).json({
            token: 'fake-jwt-token',
            user: { name: 'Timur' },
        })
    }

    return res.status(422).json({
        message: 'The given data was invalid',
        errors: { email: ['These credentials do not match our records'] },
    })
})

server.use(['/boards','/lists', '/tasks'], (req, res, next) => {
    setTimeout(next, 800)
})

server.use('/tasks/:id', (req, res, next) => {
    if (req.params.id === '999' && ['PATCH', 'DELETE'].includes(req.method)) {
        return res.status(500).json({ message: 'Simulated server error' })
    }
    next()
})

server.use(router)

const httpServer = server.listen(3001, () => {
    console.log('Mock-server is running at 3001 port')
})

const wss = new WebSocketServer({ server: httpServer })

wss.on('connection', (socket) => {
    console.log('WS client connected')
})

function broadcast(data) {
    const message = JSON.stringify(data)

    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message)
        }
    })
}