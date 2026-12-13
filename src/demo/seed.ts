/**
 * Datos ficticios de la demo. Las fechas son relativas a hoy, así que siempre hay
 * citas del día, citas sin cerrar, próximas citas y saldos por cobrar.
 * Nombres, documentos y teléfonos son inventados (teléfonos 000 000 0xx).
 */
import { DEFAULT_CATALOG, DEFAULT_SETTINGS, type CatalogItem, type ClinicSettings, type Expense, type Patient, type Service } from '@/types'

export interface DemoDb {
  patients: Patient[]
  services: Service[]
  expenses: Expense[]
  catalog: CatalogItem[]
  settings: ClinicSettings
  counters: { boleta: number }
}

let seed = 20261118
const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296
const pick = <T>(a: T[]): T => a[Math.floor(rnd() * a.length)]!
const int = (min: number, max: number) => min + Math.floor(rnd() * (max - min + 1))
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const dayOffset = (n: number) => {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() + n)
  return d
}
const id = (prefix: string, n: number) => `demo_${prefix}_${String(n).padStart(3, '0')}`

// [nombre, sexo, alergias, enfermedades, medicamentos, antecedentes]
const PATIENTS: [string, string, string, string, string, string][] = [
  ['Ana Lucía Torres Díaz', 'Femenino', 'Penicilina', '', '', 'Usó ortodoncia en la adolescencia'],
  ['Carlos Alberto Mendoza Ríos', 'Masculino', '', 'Hipertensión', 'Losartán 50 mg', ''],
  ['Rosa Elena Quispe Huamán', 'Femenino', '', '', '', 'Sensibilidad dental al frío'],
  ['Jorge Luis Salazar Peña', 'Masculino', 'Látex', '', '', 'Bruxismo nocturno'],
  ['Daniela Fernanda Castillo Vega', 'Femenino', '', '', '', ''],
  ['Luis Miguel Rojas Campos', 'Masculino', '', 'Diabetes tipo 2', 'Metformina 850 mg', 'Enfermedad periodontal leve'],
  ['Valeria Sofía Gutiérrez León', 'Femenino', '', '', '', 'Primera visita al dentista a los 20 años'],
  ['Diego Andrés Flores Paredes', 'Masculino', 'Ibuprofeno', 'Asma', 'Salbutamol inhalador', ''],
  ['Camila Alejandra Ramos Soto', 'Femenino', '', '', '', 'Brackets metálicos'],
  ['Pedro Pablo Chávez Medina', 'Masculino', '', '', '', 'Fumador'],
  ['Lucía Isabel Vargas Herrera', 'Femenino', 'Anestesia con epinefrina', 'Arritmia', '', ''],
  ['Andrés Felipe Morales Cruz', 'Masculino', '', '', '', ''],
  ['Gabriela Patricia Núñez Silva', 'Femenino', '', 'Embarazo (2.º trimestre)', 'Ácido fólico', 'Evitar radiografías'],
  ['Fernando José Aguilar Ponce', 'Masculino', '', '', '', 'Prótesis parcial superior'],
  ['Sofía Valentina Ortiz Lozano', 'Femenino', '', '', '', 'Paciente pediátrica (acompaña la madre)'],
  ['Ricardo Manuel Espinoza Tello', 'Masculino', '', 'Gastritis', 'Omeprazol', ''],
]

type SvcDef = [string, number, string, string, string | (() => string)]
const SERVICES: SvcDef[] = [
  ['Consulta y evaluación', 50, 'Evaluación general, odontograma inicial', 'Examen clínico y plan de tratamiento', ''],
  ['Limpieza dental (profilaxis)', 120, 'Placa bacteriana y cálculo supragingival', 'Destartraje con ultrasonido y pulido', ''],
  ['Curación con resina', 150, 'Caries dentinaria', 'Restauración con resina fotocurable', () => pick(['1.6', '2.6', '3.6', '4.6', '1.4', '2.5', '3.7'])],
  ['Extracción simple', 120, 'Resto radicular', 'Exodoncia simple con anestesia local', () => pick(['1.8', '2.8', '3.5', '4.4'])],
  ['Extracción de tercera molar', 350, 'Tercera molar semi-retenida', 'Exodoncia quirúrgica, sutura', () => pick(['3.8', '4.8'])],
  ['Endodoncia', 450, 'Pulpitis irreversible', 'Tratamiento de conductos', () => pick(['1.6', '2.6', '3.6', '4.6', '1.1'])],
  ['Blanqueamiento dental', 600, 'Pigmentación extrínseca', 'Blanqueamiento en consultorio (2 sesiones)', ''],
  ['Corona', 800, 'Pieza con endodoncia y gran destrucción coronaria', 'Corona de porcelana sobre metal', () => pick(['1.6', '2.6', '3.6'])],
  ['Control de ortodoncia', 150, 'Maloclusión clase II', 'Cambio de arcos y ligaduras', ''],
  ['Radiografía', 40, 'Control radiográfico', 'Radiografía periapical', () => pick(['1.6', '3.6', '4.6'])],
]
const WEIGHTS = [16, 18, 18, 6, 3, 6, 3, 2, 14, 6]
const weighted = (): SvcDef => {
  let r = rnd() * WEIGHTS.reduce((a, b) => a + b, 0)
  for (let i = 0; i < WEIGHTS.length; i++) if ((r -= WEIGHTS[i]!) < 0) return SERVICES[i]!
  return SERVICES[0]!
}
const METHODS = ['Efectivo', 'Yape', 'Yape', 'Plin', 'Tarjeta', 'Transferencia']
const HOURS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '15:00', '15:30', '16:00', '16:30', '17:00', '18:00']

interface AddOpts {
  svc?: SvcDef
  costo?: number
  pagado?: number
  adelanto?: number
  hora?: string
  notas?: string
}

export function buildDemoDb(): DemoDb {
  seed = 20261118

  const patients = PATIENTS.map(([nombre, sexo, alergias, enfermedades, medicamentos, antecedentes], i) => {
    const birth = dayOffset(-int(6, 65) * 365 - int(0, 364))
    if (nombre.startsWith('Sofía')) birth.setFullYear(new Date().getFullYear() - 9)
    const first = nombre.split(' ')[0]!.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    return {
      id: id('pac', i + 1),
      nombre,
      sexo,
      documento: String(int(40000000, 79999999)),
      telefono: `000 000 0${String(i + 1).padStart(2, '0')}`,
      email: i % 3 === 0 ? `${first}.demo@example.com` : '',
      fechaNacimiento: iso(birth),
      direccion: pick(['Miraflores', 'San Isidro', 'Surco', 'San Borja', 'Barranco', 'La Molina', 'Jesús María']) + ', Lima',
      alergias,
      enfermedades,
      medicamentos,
      antecedentes,
      notas: i === 3 ? 'Usa placa de descanso nocturna' : '',
      firstVisit: -int(10, 175),
    }
  })

  const services: Service[] = []
  let n = 0
  const add = (p: (typeof patients)[number], offset: number, estado: Service['estado'], o: AddOpts = {}) => {
    const [servicio, precio, diagnostico, tratamiento, piezas] = o.svc ?? weighted()
    const fecha = dayOffset(offset)
    const costo = o.costo ?? precio
    let pagado = 0
    if (estado === 'completado') pagado = o.pagado ?? (rnd() < 0.12 ? Math.round(costo * 0.5) : costo)
    if (estado === 'agendado' && o.adelanto) pagado = o.adelanto
    services.push({
      id: id('srv', ++n),
      patientId: p.id,
      patientName: p.nombre,
      servicio,
      fecha: iso(fecha),
      hora: o.hora ?? pick(HOURS),
      costo,
      pagado,
      estado,
      metodoPago: pagado > 0 ? pick(METHODS) : 'Efectivo',
      piezas: typeof piezas === 'function' ? piezas() : piezas,
      diagnostico: estado === 'completado' ? diagnostico : '',
      tratamiento: estado === 'completado' ? tratamiento : '',
      notas: estado === 'cancelado' ? 'Paciente canceló por motivos personales' : (o.notas ?? ''),
      ...(estado === 'cancelado' ? { motivoCancelacion: 'Motivos personales' } : {}),
      createdAt: fecha.getTime() - int(1, 10) * 86400000,
    })
  }

  patients.forEach((p, i) => {
    const visits = i < 5 ? int(4, 7) : int(1, 4)
    add(p, p.firstVisit, 'completado', { svc: SERVICES[0] })
    for (let v = 1; v < visits; v++) add(p, int(p.firstVisit + 3, -2), rnd() < 0.07 ? 'cancelado' : 'completado')
  })

  const P = (i: number) => patients[i]!
  const S = (i: number) => SERVICES[i]!
  // Hoy
  add(P(0), 0, 'agendado', { svc: S(1), hora: '09:30' })
  add(P(8), 0, 'agendado', { svc: S(8), hora: '11:00' })
  add(P(5), 0, 'completado', { svc: S(2), hora: '10:00', pagado: 150 })
  add(P(11), 0, 'agendado', { svc: S(5), hora: '15:30', adelanto: 200, notas: 'Dejó adelanto de S/ 200' })
  add(P(14), 0, 'agendado', { svc: S(0), hora: '17:00' })
  // Próximos días
  add(P(2), 1, 'agendado', { svc: S(6), hora: '10:00' })
  add(P(9), 2, 'agendado', { svc: S(1), hora: '16:00' })
  add(P(3), 3, 'agendado', { svc: S(2), hora: '09:00' })
  add(P(12), 5, 'agendado', { svc: S(0), hora: '11:30', notas: 'Paciente gestante: sin radiografías' })
  add(P(8), 6, 'agendado', { svc: S(8), hora: '18:00' })
  add(P(13), 12, 'agendado', { svc: S(7), hora: '15:00' })
  // Citas vencidas sin cerrar
  add(P(6), -2, 'agendado', { svc: S(1), hora: '10:30' })
  add(P(15), -4, 'agendado', { svc: S(9), hora: '16:30' })
  // Saldos pendientes
  add(P(1), -9, 'completado', { svc: S(7), pagado: 400, notas: 'Paga el saldo en la próxima cita' })
  add(P(4), -6, 'completado', { svc: S(5), pagado: 250 })

  const expenses: Expense[] = []
  let e = 0
  const exp = (offset: number, concepto: string, categoria: string, tipo: Expense['tipo'], monto: number, proveedor = '', notas = '') =>
    expenses.push({
      id: id('egr', ++e),
      concepto,
      categoria,
      tipo,
      monto,
      fecha: iso(dayOffset(offset)),
      proveedor,
      notas,
      createdAt: dayOffset(offset).getTime(),
    })

  const now = new Date()
  for (let m = 5; m >= 0; m--) {
    const first = new Date(now.getFullYear(), now.getMonth() - m, 1, 12)
    const off = (d: number) =>
      Math.round((new Date(first.getFullYear(), first.getMonth(), d, 12).getTime() - dayOffset(0).getTime()) / 86400000)
    const ok = (d: number) => off(d) <= 0
    if (ok(1)) exp(off(1), 'Alquiler del consultorio', 'Alquiler', 'gasto', 1500, 'Inmobiliaria')
    if (ok(8)) exp(off(8), 'Luz, agua e internet', 'Servicios (luz, agua, internet)', 'gasto', int(220, 290))
    if (ok(10)) exp(off(10), 'Resinas, adhesivos y anestésicos', 'Materiales e insumos', 'gasto', int(380, 650), 'Distribuidora Dental')
    if (ok(15)) exp(off(15), 'Sueldo asistente dental', 'Personal', 'gasto', 1300)
    if (ok(20) && m % 2 === 0) exp(off(20), 'Guantes, mascarillas y bioseguridad', 'Materiales e insumos', 'gasto', int(150, 260), 'Distribuidora Dental')
    if (ok(22) && m % 2 === 1) exp(off(22), 'Trabajo de laboratorio (coronas/prótesis)', 'Laboratorio dental', 'gasto', int(300, 520), 'Laboratorio dental')
    if (ok(25)) exp(off(25), 'Publicidad en redes sociales', 'Marketing', 'gasto', int(120, 220))
  }
  exp(-150, 'Sillón dental eléctrico', 'Equipos', 'inversion', 9800, 'Equipos Dentales', 'Pago al contado')
  exp(-95, 'Autoclave clase B 18 L', 'Equipos', 'inversion', 3500, 'Equipos Dentales')
  exp(-60, 'Curso de estética dental', 'Capacitación', 'inversion', 1200, 'Colegio Odontológico')
  exp(-33, 'Mantenimiento de compresora', 'Mantenimiento', 'gasto', 280, 'Técnico dental')
  exp(-12, 'Lámpara de fotocurado LED', 'Equipos', 'inversion', 850, 'Distribuidora Dental')
  exp(-3, 'Kit de blanqueamiento (5 pacientes)', 'Materiales e insumos', 'gasto', 540, 'Distribuidora Dental')

  return {
    patients: patients.map(({ firstVisit, ...p }) => ({ ...p, createdAt: dayOffset(firstVisit).getTime() - 3600000 })),
    services,
    expenses,
    catalog: DEFAULT_CATALOG.map((c, i) => ({ ...c, id: `cat_${String(i + 1).padStart(2, '0')}` })),
    settings: {
      ...DEFAULT_SETTINGS,
      ruc: '20000000001',
      direccion: 'Av. Ejemplo 123, Lima',
      telefono: '000 000 000',
    },
    counters: { boleta: 0 },
  }
}
