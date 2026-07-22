import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { authRoutes } from './modules/auth/auth.routes'

const app = new Hono()

const frontendUrl = (process.env.FRONTEND_URL ?? 'http://localhost:5173').replace(/\/+$/, '')
const allowedOrigins = [
  ...new Set([
    frontendUrl,
    frontendUrl.replace('127.0.0.1', 'localhost'),
    frontendUrl.replace('localhost', '127.0.0.1'),
  ]),
]

app.use(
  '/*',
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
)

app.get('/', (c) => {
  return c.text('Hello buddy, hope you\'re having a great day!')
})

app.get('/health', (c) => c.json({ status: 'ok' }))

app.route('/auth', authRoutes)

export default {
  port: Number(process.env.PORT) || 3000,
  fetch: app.fetch,
}
