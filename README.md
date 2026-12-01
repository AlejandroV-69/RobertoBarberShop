# 💈 Barber Shop Roberto — Sistema de Gestión y Reservas

Plataforma web integral (PWA) diseñada para digitalizar y automatizar la gestión de turnos de una barbería. Desarrollada con **React + Vite + Supabase** para renderizado estático.

---

## 🚀 Características

### Módulo del Cliente
- ✅ Registro y autenticación por teléfono + clave
- ✅ Reserva de turnos con calendario interactivo
- ✅ Horarios disponibles en tiempo real
- ✅ Validación de días bloqueados y completos
- ✅ Consulta y cancelación de turnos (soft delete)
- ✅ Etiquetas visuales: Vencido, De Hoy, Próximo
- ✅ PWA instalable (manifest + service worker)

### Módulo del Administrador
- ✅ Dashboard con filtros (Hoy / Mes / Todos)
- ✅ Turnos del día resaltados en amarillo
- ✅ Botones rápidos: Completado / Eliminado
- ✅ Registro de nuevos clientes (modal)
- ✅ Buscador de clientes en tiempo real
- ✅ Bloqueo de días (con validación de turnos existentes)
- ✅ Resumen estadístico de turnos

---

## 📦 Stack Tecnológico

| Tecnología | Uso |
|---|---|
| **React 18** | Framework UI |
| **TypeScript** | Tipado estático |
| **Vite** | Build tool + dev server |
| **Tailwind CSS 4** | Estilos |
| **Framer Motion** | Animaciones |
| **Lucide React** | Iconos |
| **Supabase** | Backend + Base de datos |
| **date-fns** | Manejo de fechas |
| **React Router** | Navegación SPA |

---

## ⚙️ Configuración

### 1. Crear proyecto en Supabase

1. Ve a [supabase.com](https://supabase.com) y crea un proyecto nuevo
2. Espera a que la base de datos esté lista

### 2. Crear las tablas

Ve a **SQL Editor** en el dashboard de Supabase y ejecuta el contenido del archivo `supabase-schema.sql` incluido en este proyecto.

Esto creará:
- `clientes` — Datos de los clientes
- `turnos` — Turnos reservados
- `dias_bloqueados` — Días no laborables

### 3. Configurar variables de entorno

Copia el archivo `.env.example` a `.env`:

```bash
cp .env.example .env
```

Edita `.env` con tus credenciales de Supabase:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6...
```

> Puedes encontrar estos valores en: Supabase Dashboard → Settings → API

### 4. Instalar dependencias y ejecutar

```bash
npm install
npm run dev
```

La app estará disponible en `http://localhost:3000`

### 5. Build para producción

```bash
npm run build
```

Los archivos estáticos se generan en la carpeta `dist/`.

---

## 🌐 Despliegue

### Opciones recomendadas para hosting estático:

| Plataforma | Comando | Notas |
|---|---|---|
| **Vercel** | `vercel deploy` | Detecta Vite automáticamente |
| **Netlify** | `netlify deploy --prod` | Configurar build: `npm run build`, publish: `dist` |
| **Cloudflare Pages** | Via dashboard | Build: `npm run build`, Output: `dist` |
| **GitHub Pages** | `gh-pages -d dist` | Necesita configuración de base URL |

---

## 🔐 Credenciales por defecto

| Rol | Acceso | Contraseña |
|---|---|---|
| **Admin** | `/admin` | `barber2024` |
| **Cliente** | `/login` | Se registra con teléfono + clave |

> ⚠️ Para producción, mueve la contraseña de admin a una Edge Function de Supabase o variable de entorno del servidor.

---

## 📱 PWA (Progressive Web App)

La app es instalable en dispositivos móviles:
- **Android**: Menú del navegador → "Agregar a pantalla de inicio"
- **iOS**: Compartir → "Agregar a pantalla de inicio"

Funciona a pantalla completa como una app nativa.

---

## 📁 Estructura del proyecto

```
├── public/
│   ├── manifest.json       # PWA manifest
│   ├── sw.js              # Service Worker
│   └── icons/             # Iconos de la app
├── src/
│   ├── components/
│   │   ├── Landing.tsx        # Portada de bienvenida
│   │   ├── Login.tsx          # Login/Registro de clientes
│   │   ├── ClientDashboard.tsx # Panel del cliente
│   │   ├── AdminLogin.tsx     # Login del administrador
│   │   └── AdminPanel.tsx     # Panel de administración
│   ├── lib/
│   │   ├── supabase.ts    # Configuración de Supabase + tipos
│   │   └── utils.ts       # Funciones utilitarias
│   ├── App.tsx            # Router principal
│   ├── main.tsx           # Entry point
│   └── index.css          # Estilos globales (Tailwind)
├── supabase-schema.sql    # SQL para crear tablas en Supabase
├── .env.example           # Template de variables de entorno
└── README.md              # Este archivo
```

---

## 🗄️ Estructura de la Base de Datos

### clientes
| Campo | Tipo | Descripción |
|---|---|---|
| id | UUID | Identificador único |
| nombre | TEXT | Nombre del cliente |
| telefono | TEXT | Teléfono (único) |
| clave | TEXT | Contraseña de acceso |
| created_at | TIMESTAMPTZ | Fecha de registro |

### turnos
| Campo | Tipo | Descripción |
|---|---|---|
| id | UUID | Identificador único |
| cliente_id | UUID | Referencia al cliente |
| fecha | DATE | Fecha del turno |
| hora | TEXT | Hora del turno (ej: "14:30") |
| estado | TEXT | pendiente / completado / eliminado |
| created_at | TIMESTAMPTZ | Fecha de creación |

### dias_bloqueados
| Campo | Tipo | Descripción |
|---|---|---|
| id | UUID | Identificador único |
| fecha | DATE | Fecha bloqueada (única) |
| motivo | TEXT | Razón del bloqueo |
| created_at | TIMESTAMPTZ | Fecha de creación |

---

## 🛡️ Seguridad

- ✅ Consultas preparadas (Supabase client previene inyección SQL)
- ✅ Row Level Security (RLS) habilitado en todas las tablas
- ✅ Validación de datos en frontend y backend
- ✅ Bloqueo de días con verificación de turnos existentes
- ⚠️ Para producción: implementar Supabase Auth real y mover lógica sensible a Edge Functions

---

## 📄 Licencia

Proyecto desarrollado para Barber Shop Roberto. Uso libre para fines educativos y comerciales.

---

**💈💈💈 ¡Tu estilo, nuestra pasión! 💈💈💈**
