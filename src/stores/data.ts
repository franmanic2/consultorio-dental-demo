import { reactive } from 'vue'
import {
  DEFAULT_CATALOG,
  DEFAULT_SETTINGS,
  type CatalogItem,
  type ClinicSettings,
  type Expense,
  type Patient,
  type Service,
} from '@/types'
import { buildDemoDb, type DemoDb } from '@/demo/seed'

/**
 * Capa de datos de la DEMO: misma API que la versión de producción (Firestore),
 * pero los datos viven en el localStorage del navegador de cada visitante.
 */

type WithoutId<T> = Omit<T, 'id'>

const STORAGE_KEY = 'demo_db_v1'

export const data = reactive({
  patients: [] as Patient[],
  services: [] as Service[],
  expenses: [] as Expense[],
  catalog: [] as CatalogItem[],
  settings: { ...DEFAULT_SETTINGS } as ClinicSettings,
  loaded: { patients: false, services: false, expenses: false, catalog: false },
  error: '' as string,
})

let db: DemoDb | null = null

function load(): DemoDb {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as DemoDb
  } catch {
    /* datos corruptos: se regeneran */
  }
  const fresh = buildDemoDb()
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh))
  return fresh
}

function store(): DemoDb {
  return (db ??= load())
}

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T

/** Copia el estado guardado al estado reactivo, con el mismo orden que usaba Firestore. */
function publish() {
  const d = store()
  data.patients = clone(d.patients).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  data.services = clone(d.services).sort((a, b) =>
    (b.fecha + (b.hora ?? '')).localeCompare(a.fecha + (a.hora ?? '')),
  )
  data.expenses = clone(d.expenses).sort((a, b) => b.fecha.localeCompare(a.fecha) || b.createdAt - a.createdAt)
  data.catalog = clone(d.catalog).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  data.settings = { ...DEFAULT_SETTINGS, ...d.settings }
  data.loaded = { patients: true, services: true, expenses: true, catalog: true }
}

function commit() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store()))
  } catch {
    data.error = 'No se pudo guardar en el almacenamiento del navegador.'
  }
  publish()
}

const newId = (prefix: string) => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

export function startSync() {
  data.error = ''
  publish()
}

export function stopSync() {
  data.patients = []
  data.services = []
  data.expenses = []
  data.catalog = []
  data.loaded = { patients: false, services: false, expenses: false, catalog: false }
}

/** Vuelve a los datos de ejemplo originales (fechas recalculadas a partir de hoy). */
export function resetDemo() {
  db = buildDemoDb()
  commit()
}

/** Quita los campos vacíos, igual que en producción. */
function clean<T extends object>(obj: T): T {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'id' || v === undefined) continue
    out[k] = typeof v === 'string' ? v.trim() : v
  }
  return out as T
}

function update<T extends { id: string }>(list: T[], id: string, patch: Partial<T>) {
  const i = list.findIndex((x) => x.id === id)
  if (i < 0) throw new Error('El registro ya no existe.')
  list[i] = { ...list[i]!, ...patch }
}

// ---------- Pacientes ----------
export async function savePatient(p: WithoutId<Patient> & { id?: string }): Promise<string> {
  const d = store()
  const body = clean(p)
  if (p.id) {
    update(d.patients, p.id, body)
    const nombre = p.nombre.trim()
    d.services.filter((s) => s.patientId === p.id).forEach((s) => (s.patientName = nombre))
    commit()
    return p.id
  }
  const id = newId('pac')
  d.patients.push({ ...body, id, createdAt: Date.now() } as Patient)
  commit()
  return id
}

export async function deletePatient(id: string) {
  const d = store()
  d.services = d.services.filter((s) => s.patientId !== id)
  d.patients = d.patients.filter((p) => p.id !== id)
  commit()
}

// ---------- Servicios / atenciones ----------
export async function saveService(s: WithoutId<Service> & { id?: string }): Promise<string> {
  const d = store()
  const body = clean(s)
  if (s.id) {
    update(d.services, s.id, body)
    commit()
    return s.id
  }
  const id = newId('srv')
  d.services.push({ ...body, id, createdAt: Date.now() } as Service)
  commit()
  return id
}

export async function updateService(id: string, patch: Partial<Service>) {
  update(store().services, id, clean(patch))
  commit()
}

export async function deleteService(id: string) {
  const d = store()
  d.services = d.services.filter((s) => s.id !== id)
  commit()
}

/** Asigna un número de boleta correlativo (una sola vez por servicio). */
export async function ensureBoletaNumber(serviceId: string): Promise<number> {
  const d = store()
  const s = d.services.find((x) => x.id === serviceId)
  if (!s) throw new Error('El servicio ya no existe.')
  if (s.boletaNumero) return s.boletaNumero
  d.counters.boleta += 1
  s.boletaNumero = d.counters.boleta
  commit()
  return s.boletaNumero
}

// ---------- Egresos ----------
export async function saveExpense(e: WithoutId<Expense> & { id?: string }): Promise<string> {
  const d = store()
  const body = clean(e)
  if (e.id) {
    update(d.expenses, e.id, body)
    commit()
    return e.id
  }
  const id = newId('egr')
  d.expenses.push({ ...body, id, createdAt: Date.now() } as Expense)
  commit()
  return id
}

export async function deleteExpense(id: string) {
  const d = store()
  d.expenses = d.expenses.filter((x) => x.id !== id)
  commit()
}

// ---------- Catálogo ----------
export async function saveCatalogItem(item: WithoutId<CatalogItem> & { id?: string }) {
  const d = store()
  const body = clean(item)
  if (item.id) update(d.catalog, item.id, body)
  else d.catalog.push({ ...body, id: newId('cat') } as CatalogItem)
  commit()
}

export async function deleteCatalogItem(id: string) {
  const d = store()
  d.catalog = d.catalog.filter((c) => c.id !== id)
  commit()
}

export async function seedCatalog() {
  const d = store()
  const existing = new Set(d.catalog.map((c) => c.nombre.toLowerCase()))
  DEFAULT_CATALOG.filter((c) => !existing.has(c.nombre.toLowerCase())).forEach((c) =>
    d.catalog.push({ ...c, id: newId('cat') }),
  )
  commit()
}

// ---------- Configuración ----------
export async function saveSettings(s: ClinicSettings) {
  const d = store()
  d.settings = { ...d.settings, ...clean(s) }
  commit()
}
