# Learning About QA

Plataforma web interactiva y responsiva para aprender **Quality Assurance (QA)** desde fundamentos básicos hasta **Senior QA Engineer**, con laboratorios prácticos dentro del mismo sitio, URLs oficiales de descarga de herramientas y seguimiento de progreso por usuario autenticado.

## Características principales

- **Autenticación y progreso por usuario**: Registro, inicio de sesión, cuenta demo (`demo@learningqa.dev` / `QA2026!`), guardado de lecciones completadas, laboratorios aprobados, notas de quiz y apuntes personales.
- **4 Niveles de aprendizaje (12 módulos completos)**:
  1. **Básico (Trainee / Junior)**: Mentalidad QA/QC/Testing, Partición de Equivalencia y Valores Límite, Reporte de Bugs & Bug Hunt.
  2. **Intermedio (Mid QA)**: Testing Exploratorio y DevTools/Responsive, API Testing REST en vivo, SQL QA Console en vivo.
  3. **Avanzado (Automation)**: Selectores Robustos, Playwright + Page Object Model, CI/CD con GitHub Actions.
  4. **Senior (Lead / Staff)**: Performance & Carga (k6/JMeter), Seguridad OWASP Top 10 & WCAG, Estrategia QA & Métricas DORA.
- **Laboratorios integrados**: Bug Hunt Checkout, API REST Playground contra Express, Consola SQLite real, Inspector de Selectores DOM, Simulador de Carga p95 y más.
- **Centro de Herramientas QA**: Directorio filtrable con enlaces oficiales para descargar Postman, Bruno, Playwright, DBeaver, k6, JMeter, OWASP ZAP, Docker, etc.
- **Dual DB**: SQLite integrado (`node:sqlite`) en local sin configuración adicional, y PostgreSQL automático mediante `DATABASE_URL` en producción (Render).

## Ejecutar en local

```bash
npm install
npm run dev
```

- Frontend (Vite): `http://localhost:5173`
- Backend (Express + Sandbox API): `http://localhost:3001`

Para probar el modo producción exactamente igual que en Render:

```bash
npm run build
npm start
```

## Publicar en Render (con PostgreSQL en Neon)

Incluye `render.yaml` listo para Blueprint o despliegue manual como **Web Service** de Node.js conectado a tu base PostgreSQL en **Neon**.

1. En [Neon Console](https://console.neon.tech), crea un proyecto nuevo (o una nueva base de datos `learning_about_qa` dentro de tu proyecto para no mezclar tablas) y copia su **Connection string** (`postgresql://...`).
2. En [Render](https://dashboard.render.com) elige **New + → Blueprint** (conecta tu repo `learning-about-qa`) **o** **New + → Web Service**:
   - **Runtime**: `Node`
   - **Build Command**: `npm ci && npm run build`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
3. Configura las variables de entorno en Render:
   - `NODE_ENV` = `production`
   - `SESSION_SECRET` = *(generado automáticamente en Blueprint o una cadena larga aleatoria)*
   - `DATABASE_URL` = *(tu Connection string de Neon)*
