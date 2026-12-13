import { reactive } from 'vue'

/**
 * Autenticación de la DEMO: no hay servidor. La sesión se guarda en el navegador.
 * (La versión de producción usa Firebase Authentication.)
 */
export const DEMO_USER = 'demo'
export const DEMO_PASSWORD = 'demo123'

const KEY = 'demo_session'

export interface DemoUser {
  username: string
}

function readSession(): DemoUser | null {
  const u = localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY)
  return u ? { username: u } : null
}

export const authState = reactive<{ user: DemoUser | null; ready: boolean }>({ user: readSession(), ready: true })

export const authReady = Promise.resolve()

export function getSavedUsername(): string {
  return localStorage.getItem(KEY) ?? DEMO_USER
}

export function usernameOf(u: DemoUser | null): string {
  return u?.username ?? ''
}

export async function login(username: string, password: string, remember: boolean) {
  const user = username.trim().toLowerCase()
  if (!user || !password) throw new Error('Ingresa usuario y contraseña.')
  if (user !== DEMO_USER || password !== DEMO_PASSWORD) {
    throw new Error(`Usuario o contraseña incorrectos. Usa ${DEMO_USER} / ${DEMO_PASSWORD}.`)
  }
  ;(remember ? localStorage : sessionStorage).setItem(KEY, user)
  authState.user = { username: user }
}

export async function logout() {
  localStorage.removeItem(KEY)
  sessionStorage.removeItem(KEY)
  authState.user = null
}
