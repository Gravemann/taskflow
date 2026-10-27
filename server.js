import jsonServer from 'json-server'
import { WebSocket, WebSocketServer } from 'ws'

const server = jsonServer.create()

const router = jsonServer.router('db.json')
router.render = (req, res) => {
    if (req.path.startsWith('/tasks') && ['POST', 'DELETE', 'PATCH'].includes(req.method)) {
        broadcast({ type: 'tasks:updated', payload: router.db.get('tasks').value() })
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

server.use('/tasks', (req, res, next) => {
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