import jsonServer from 'json-server'

const server = jsonServer.create()
const router = jsonServer.router('db.json')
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
server.listen(3001, () => {
    console.log('Mock-server is running at 3001 port')
})
