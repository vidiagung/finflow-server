import { prisma } from '../../lib/prisma'
import { signAccessToken } from '../../lib/jwt'

export type PublicUser = { id: string; email: string; role: string }
export type AuthResult = { accessToken: string; user: PublicUser }

export async function registerUser(
  email: string,
  password: string,
  role = 'member',
): Promise<AuthResult> {
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) throw new Error('EMAIL_TAKEN')

  const hashed = await Bun.password.hash(password)
  const user = await prisma.user.create({
    data: { email, password: hashed, role },
  })
  return buildResult(user)
}

export type LoginMeta = { ipAddress?: string; userAgent?: string }

export async function loginUser(
  email: string,
  password: string,
  meta: LoginMeta = {},
): Promise<AuthResult> {
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) throw new Error('INVALID_CREDENTIALS')

  const valid = await Bun.password.verify(password, user.password)
  if (!valid) throw new Error('INVALID_CREDENTIALS')

  // Catat riwayat login (audit) — terlihat di pgAdmin tabel `sessions`.
  await prisma.session.create({
    data: {
      userId: user.id,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    },
  })

  return buildResult(user)
}

async function buildResult(user: {
  id: string
  email: string
  role: string
}): Promise<AuthResult> {
  const publicUser: PublicUser = { id: user.id, email: user.email, role: user.role }
  const accessToken = await signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  })
  return { accessToken, user: publicUser }
}
