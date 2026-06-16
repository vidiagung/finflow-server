import { sign, verify } from 'hono/jwt'

const SECRET = process.env.JWT_SECRET ?? 'dev-secret-change-me'
// Selaras dengan VITE_JWT_EXPIRES_IN=8h di frontend.
const EXPIRES_IN_SECONDS = 60 * 60 * 8

export type JwtPayload = {
  sub: string
  email: string
  role: string
}

export function signAccessToken(payload: JwtPayload) {
  const exp = Math.floor(Date.now() / 1000) + EXPIRES_IN_SECONDS
  return sign({ ...payload, exp }, SECRET, 'HS256')
}

export function verifyAccessToken(token: string) {
  return verify(token, SECRET, 'HS256') as Promise<JwtPayload & { exp: number }>
}
