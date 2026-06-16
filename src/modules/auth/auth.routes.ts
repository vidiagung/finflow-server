import { Hono } from 'hono'
import { getConnInfo } from 'hono/bun'
import { loginUser, registerUser } from './auth.service'

export const authRoutes = new Hono()

authRoutes.post('/login', async (c) => {
  const body = await c.req.json().catch(() => null)
  const email = typeof body?.email === 'string' ? body.email.trim() : ''
  const password = typeof body?.password === 'string' ? body.password : ''

  if (!email || !password) {
    return c.json({ message: 'Email dan password wajib diisi.' }, 400)
  }

  const userAgent = c.req.header('user-agent') ?? undefined
  const forwarded = c.req.header('x-forwarded-for')
  const ipAddress =
    forwarded?.split(',')[0]?.trim() ?? getConnInfo(c).remote.address ?? undefined

  try {
    const result = await loginUser(email, password, { ipAddress, userAgent })
    return c.json(result)
  } catch {
    return c.json({ message: 'Email atau password salah.' }, 401)
  }
})

authRoutes.post('/register', async (c) => {
  const body = await c.req.json().catch(() => null)
  const email = typeof body?.email === 'string' ? body.email.trim() : ''
  const password = typeof body?.password === 'string' ? body.password : ''

  if (!email || !password) {
    return c.json({ message: 'Email dan password wajib diisi.' }, 400)
  }
  if (password.length < 6) {
    return c.json({ message: 'Password minimal 6 karakter.' }, 400)
  }

  try {
    const result = await registerUser(email, password)
    return c.json(result, 201)
  } catch (e) {
    if (e instanceof Error && e.message === 'EMAIL_TAKEN') {
      return c.json({ message: 'Email sudah terdaftar.' }, 409)
    }
    return c.json({ message: 'Gagal mendaftar.' }, 500)
  }
})
