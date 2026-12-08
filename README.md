# Sistema Web Catálogo Digital — Promotora Zermat (Xiomara Gaitán)

Sistema web profesional desarrollado para **Promotora Zermat**, diseñado para ofrecer un catálogo digital moderno, elegante y de consulta libre sin necesidad de registro, con cotización y contacto directo por **WhatsApp**, acompañado de un **Panel Privado de Administración** con CRUD completo de productos, categorías, promociones y ajustes comerciales.

---

## 🏗️ Arquitectura del Sistema

El proyecto está organizado en una arquitectura de dos módulos independientes:

```
Catálogo Digital Zermat/
├── backend/                  # Monolito modular en Node.js, Express, TypeScript y Prisma
│   ├── prisma/
│   │   └── schema.prisma     # Modelado PostgreSQL (Admin, Categoria, Producto, etc.)
│   ├── src/
│   │   ├── config/           # Variables de entorno validadas con Zod, Prisma, Supabase
│   │   ├── controllers/      # Controladores HTTP REST
│   │   ├── middlewares/      # JWT, roles, rate limiter, error handling
│   │   ├── routes/           # Rutas públicas y privadas
│   │   ├── services/         # Lógica de negocio desacoplada
│   │   ├── types/            # Tipos e interfaces de TypeScript
│   │   ├── utils/            # Seeders, CLI seguro y generadores
│   │   └── server.ts         # Punto de entrada Express con Helmet y CORS
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                 # Aplicación Next.js 15 (App Router), React 19 y Tailwind CSS
│   ├── src/
│   │   ├── app/              # Rutas públicas (/, /catalogo, /producto/[slug], /promociones)
│   │   │   └── admin/        # Rutas privadas (/admin, /admin/productos, etc.)
│   │   ├── components/
│   │   │   ├── public/       # Header, Footer, ProductCard, WhatsAppFloatingButton
│   │   │   └── admin/        # AdminSidebar, AdminHeader
│   │   ├── context/          # AuthContext para sesión administrativa con JWT
│   │   └── lib/              # Cliente API y generador de enlaces WhatsApp
│   ├── public/
│   │   └── images/           # Logotipo oficial Promotora Zermat
│   ├── .env.example
│   └── package.json
└── README.md
```

---

## 🚀 Tecnologías Utilizadas

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS, Lucide React.
- **Backend**: Node.js, Express, TypeScript, Prisma ORM, JWT, bcryptjs, Zod, Multer.
- **Base de Datos**: PostgreSQL alojado en Supabase.
- **Almacenamiento**: Supabase Storage (`zermat-media`) con respaldo local en desarrollo.

---

## ⚙️ Configuración y Puesta en Marcha Local

### 1. Requisitos Previos
- Node.js v18 o superior (recomendado v20 / v22).
- Base de datos PostgreSQL (local o instancia gratuita de [Supabase](https://supabase.com)).

### 2. Configurar el Backend

1. Entra a la carpeta `backend`:
   ```bash
   cd backend
   ```
2. Crea el archivo `.env` basado en `.env.example`:
   ```bash
   cp .env.example .env
   ```
3. Llena tus credenciales en `.env`:
   ```env
   PORT=5000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:3000

   DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT_REF].supabase.co:5432/postgres?pgbouncer=true"
   DIRECT_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT_REF].supabase.co:5432/postgres"

   JWT_SECRET="clave_secreta_super_segura_para_firmar_tokens_jwt"
   JWT_EXPIRES_IN="7d"

   SUPABASE_URL="https://[PROJECT_REF].supabase.co"
   SUPABASE_SERVICE_ROLE_KEY="eyJh..."
   SUPABASE_BUCKET="zermat-media"
   ```
4. Genera el cliente de Prisma y aplica las migraciones:
   ```bash
   npx prisma generate
   npx prisma db push
   ```
5. Siembra la base de datos con los datos oficiales iniciales y el primer administrador:
   ```bash
   npm run seed
   ```
   > **Credenciales por defecto del Administrador Inicial:**
   > - **Correo:** `admin@zermat.com`
   > - **Contraseña:** `Zermat2026!`

6. Inicia el servidor de desarrollo del backend:
   ```bash
   npm run dev
   ```
   El backend estará disponible en `http://localhost:5000`.

### 3. Configurar el Frontend

1. En una nueva terminal, entra a la carpeta `frontend`:
   ```bash
   cd frontend
   ```
2. Crea tu archivo `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
3. Verifica las variables:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
4. Inicia el servidor de desarrollo de Next.js:
   ```bash
   npm run dev
   ```
5. Abre en tu navegador:
   - **Catálogo Público:** [http://localhost:3000](http://localhost:3000)
   - **Panel Administrativo:** [http://localhost:3000/admin](http://localhost:3000/admin)

---

## 📱 Integración con WhatsApp

Cada producto cuenta con un botón directo a WhatsApp que autogenera un mensaje codificado utilizando la URL de `wa.me`:

```
Hola, estoy interesado en el siguiente producto de Promotora Zermat:

Producto: [Nombre del producto]
Código: [Código del producto]

¿Podrían brindarme más información sobre su precio y disponibilidad?
```

El número de WhatsApp de la promotora y la plantilla del mensaje pueden ser modificados en cualquier momento desde el **Panel de Administración > Configuración Negocio**.

---

## 🔐 Creación Segura de Administradores Adicionales (CLI)

Por razones de seguridad, no existe un registro público de administradores. Para crear administradores de forma segura por consola:

```bash
cd backend
npm run create-admin
```
Sigue las instrucciones interactivas para definir nombre, correo, contraseña y rol (`ADMIN` o `SUPERADMIN`).

---

## ☁️ Guía de Despliegue en Producción

### 1. Base de datos & Almacenamiento (Supabase)
1. Crea un nuevo proyecto en [Supabase](https://supabase.com).
2. Ve a **Storage** y crea un bucket público llamado `zermat-media`.
3. Copia las URLs de conexión de PostgreSQL a tu backend.

### 2. Backend (Render)
1. Crea un nuevo **Web Service** en Render conectado al repositorio (`https://catalogo-digital-zermat.onrender.com`).
2. Root Directory: `backend`
3. Build Command: `npm install && npm run build`
4. Start Command: `npm start`
5. Configura las Variables de Entorno especificadas en `.env.example` (`FRONTEND_URL=https://catalogodigitalzermat.vercel.app`).

### 3. Frontend (Vercel)
1. Importa el repositorio en [Vercel](https://vercel.com) (`https://catalogodigitalzermat.vercel.app`).
2. Root Directory: `frontend`
3. Variables de entorno:
   - `NEXT_PUBLIC_API_URL=https://catalogo-digital-zermat.onrender.com/api`
   - `NEXT_PUBLIC_SITE_URL=https://catalogodigitalzermat.vercel.app`
4. Haz clic en **Deploy**.
