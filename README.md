# Sonrisa Dental · Gestión de consultorio odontológico (demo)

Aplicación web para administrar un consultorio dental: pacientes con historia clínica, agenda de citas,
cobros y saldos, boletas en PDF enviadas por WhatsApp, egresos y un dashboard contable.

> **Demo de portafolio.** Es una versión de una app que desarrollé y está en producción para un consultorio real.
> Aquí la marca es ficticia, **todos los datos son inventados** y no hay servidor: cada visitante trabaja
> con su propia copia de los datos en el navegador. Puedes crear, editar y borrar lo que quieras y luego
> pulsar **Restablecer datos**.

**Demo en vivo:** _(enlace de Vercel)_ · Usuario `demo` · Contraseña `demo123`

## Funcionalidades

- **Dashboard**: ingresos, egresos, utilidad y cuentas por cobrar del mes; gráfico de ingresos vs. egresos y
  ranking de servicios y pacientes.
- **Pacientes**: ficha con datos personales y antecedentes médicos (alergias, enfermedades, medicamentos) e
  historial de atenciones con diagnóstico, tratamiento y piezas dentales.
- **Agenda**: citas del día, próximas citas, citas vencidas sin cerrar (con alertas), reprogramación y cancelación con motivo.
- **Cobros**: pagos parciales y abonos por método (efectivo, Yape, Plin, tarjeta, transferencia) y lista de saldos por cobrar.
- **Boletas en PDF** con número correlativo, generadas en el navegador (jsPDF) y enviadas por WhatsApp
  (descarga y abre el chat en PC, o usa el menú de compartir nativo en el celular).
- **Egresos**: inversiones y gastos por categoría y proveedor.
- **Contabilidad**: resumen por periodo e indicadores.
- **Diseño responsive / PWA**: menú lateral en escritorio, barra inferior en el celular y se puede instalar en la pantalla de inicio.

## Stack

| Capa | Tecnología |
|------|------------|
| Frontend | Vue 3 (Composition API, `<script setup>`), TypeScript, Vue Router |
| Build | Vite |
| Gráficos | Chart.js + vue-chartjs |
| PDF | jsPDF + jspdf-autotable |
| Datos (producción) | Firebase Authentication + Cloud Firestore (sincronización en tiempo real, caché offline y reglas de seguridad) |
| Datos (esta demo) | `localStorage`, con la misma API de stores que la versión de Firestore |
| Despliegue | Vercel |

## Arquitectura

```
src/
├── views/         Pantallas (Dashboard, Agenda, Pacientes, Contabilidad, …)
├── components/    Layout, modales de registro/cobro/cancelación, gráficos, tarjetas
├── stores/        Estado reactivo: auth, data (CRUD) y ui (modales y toasts)
├── composables/   Acciones reutilizables sobre servicios
├── utils/         Cálculo de estadísticas, formato y generación de boletas PDF
└── demo/seed.ts   Generador de datos ficticios (fechas relativas a hoy)
```

Las vistas solo hablan con `stores/data.ts`. En producción ese store se suscribe a Firestore con `onSnapshot`
y usa transacciones para el correlativo de boletas. En la demo, la misma interfaz guarda los datos en `localStorage`,
así que el resto de la app no cambia.

## Ejecutar en local

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # verificación de tipos + build en dist/
```

## Despliegue

Importa el repositorio en [Vercel](https://vercel.com) (**Add New → Project**). La configuración está en
`vercel.json` (build de Vite, reescritura de rutas para el router y cabeceras de seguridad). No necesita variables de entorno.
