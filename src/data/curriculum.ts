import type { Lesson, LevelInfo } from '../types/qa';

export const LEVELS: LevelInfo[] = [
  {
    id: 'basic',
    badge: 'Nivel 1 • Básico',
    title: 'Fundamentos de QA',
    roleTitle: 'QA Trainee / Junior',
    description: 'Domina la mentalidad de calidad, diseño de casos de prueba sin huecos y reportes de bugs de nivel profesional.',
    accentColor: 'emerald',
  },
  {
    id: 'mid',
    badge: 'Nivel 2 • Intermedio',
    title: 'QA Manual Pro, APIs & SQL',
    roleTitle: 'QA Engineer Mid',
    description: 'Da el salto técnico: pruebas exploratorias con DevTools, validación de APIs REST y auditoría de datos con SQL.',
    accentColor: 'sky',
  },
  {
    id: 'advanced',
    badge: 'Nivel 3 • Avanzado',
    title: 'Automatización E2E & CI/CD',
    roleTitle: 'QA Automation Engineer',
    description: 'Construye suites estables con selectores accesibles, Playwright + Page Object Model y pipelines en GitHub Actions.',
    accentColor: 'violet',
  },
  {
    id: 'senior',
    badge: 'Nivel 4 • Senior',
    title: 'Calidad a Escala & Estrategia',
    roleTitle: 'Senior / Lead QA Engineer',
    description: 'Pruebas de carga y performance, seguridad OWASP, accesibilidad WCAG, Shift-Left y liderazgo técnico de releases.',
    accentColor: 'amber',
  },
];

export const LESSONS: Lesson[] = [
  // ===================== NIVEL 1: BÁSICO =====================
  {
    id: 'basic-1-qa-mindset',
    level: 'basic',
    order: 1,
    title: 'Mentalidad QA: QA vs QC vs Testing',
    subtitle: 'Cómo prevenir defectos antes de que lleguen a código y dominar el STLC.',
    durationMinutes: 15,
    xp: 100,
    objectives: [
      'Distinguir claramente entre Quality Assurance (QA), Quality Control (QC) y Testing.',
      'Aplicar el Ciclo de Vida del Testing (STLC) junto al desarrollo ágil.',
      'Entender los 7 principios fundamentales del testing (basados en ISTQB).',
    ],
    sections: [
      {
        title: '1. ¿Cuál es la diferencia real entre QA, QC y Testing?',
        body: 'Muchos equipos usan estos términos como sinónimos, pero un QA Engineer profesional entiende que operan en momentos distintos:',
        bullets: [
          'QA (Quality Assurance — Aseguramiento): Orientado al PROCESO y a la PREVENCIÓN. Ejemplo: definir criterios de aceptación claros, checklists de Definition of Done, revisiones tempranas (Shift-Left).',
          'QC (Quality Control — Control): Orientado al PRODUCTO y a la DETECCIÓN. Ejemplo: revisar si la build cumple los requisitos antes de liberar.',
          'Testing (Pruebas): Es la ejecución concreta de pruebas (manuales o automatizadas) para descubrir defectos y medir riesgos.',
        ],
        tip: 'No esperes a que el código esté terminado para empezar: leer una historia de usuario ambigua y hacer preguntas a Producto ahorra hasta 10x el costo de corregir un bug en producción.',
      },
      {
        title: '2. El STLC (Software Testing Life Cycle)',
        body: 'El testing no es solo "hacer clic al final". Sigue 6 fases iterativas dentro de cada sprint:',
        bullets: [
          '1) Análisis de Requisitos: Detectar ambigüedades, reglas faltantes y casos borde.',
          '2) Planificación de Pruebas: Estimar esfuerzo, riesgos, ambientes y herramientas.',
          '3) Diseño de Casos de Prueba: Crear escenarios positivos, negativos y datos de prueba.',
          '4) Configuración del Ambiente: Preparar usuarios de prueba, seeds de BD y flags.',
          '5) Ejecución: Correr pruebas, capturar evidencias y reportar bugs.',
          '6) Cierre: Evaluar cobertura, defectos abiertos y lecciones aprendidas.',
        ],
      },
      {
        title: '3. Los 7 Principios del Testing que todo Senior recuerda',
        body: 'Estos principios guían cómo priorizas tu tiempo limitado cuando es imposible probarlo todo:',
        bullets: [
          'El testing muestra la presencia de defectos, nunca su ausencia total.',
          'El testing exhaustivo es imposible: usa análisis de riesgo y particiones.',
          'Testing temprano (Shift-Left) reduce drásticamente el costo de reparación.',
          'Agrupación de defectos (Pareto): ~80% de los bugs suelen concentrarse en ~20% de los módulos complejos.',
          'Paradoja del pesticida: repetir siempre los mismos tests deja de encontrar bugs nuevos; renueva tus escenarios.',
        ],
      },
    ],
    practiceSteps: [
      'Lee cada situación real en el laboratorio interactivo inferior.',
      'Identifica si corresponde a QA (prevención/proceso), QC (verificación/producto) o Testing (ejecución técnica).',
      'Completa el clasificador con 100% de acierto y resuelve el quiz para ganar tus primeros 100 XP.',
    ],
    labType: 'quiz-scenarios',
    labTitle: 'Laboratorio 1: Clasificador QA vs QC vs Testing',
    labDescription: 'Clasifica estas actividades reales de un equipo ágil para afinar tu criterio profesional.',
    toolIds: ['jira'],
    quiz: [
      {
        id: 'q1-1',
        question: '¿Qué principio explica por qué ejecutar exactamente la misma regresión manual durante 6 meses deja de detectar errores nuevos?',
        options: [
          'Ausencia de errores es una falacia',
          'Paradoja del pesticida',
          'Testing dependiente del contexto',
          'Agrupación de defectos',
        ],
        correctIndex: 1,
        explanation: 'La paradoja del pesticida indica que si repites los mismos casos una y otra vez, los bugs nuevos en rutas no cubiertas pasan desapercibidos.',
      },
      {
        id: 'q1-2',
        question: 'Participar en el refinamiento para aclarar qué pasa cuando un cupón expira a medianoche es principalmente una actividad de:',
        options: ['QA (Prevención)', 'Testing de carga', 'QC post-release', 'Sanity Testing'],
        correctIndex: 0,
        explanation: 'Prevenir ambigüedades antes de escribir código es aseguramiento de la calidad (QA) y práctica Shift-Left.',
      },
    ],
  },
  {
    id: 'basic-2-test-design',
    level: 'basic',
    order: 2,
    title: 'Diseño de Casos de Prueba y Técnicas Black-Box',
    subtitle: 'Partición de Equivalencia, Valores Límite y estructura profesional de un Test Case.',
    durationMinutes: 20,
    xp: 120,
    objectives: [
      'Redactar casos de prueba claros, repetibles e independientes.',
      'Reducir cientos de combinaciones usando Partición de Equivalencia (EP).',
      'Cazar errores clásicos de off-by-one (< vs <=) con Análisis de Valores Límite (BVA).',
    ],
    sections: [
      {
        title: '1. Anatomía de un Test Case Profesional',
        body: 'Cualquier persona del equipo debería poder ejecutar tu caso de prueba sin adivinar nada:',
        bullets: [
          'ID y Título descriptivo: ej. TC-014 | Validar descuento 15% con compra mínima exacta.',
          'Precondiciones: Usuario autenticado con carrito >= $100 y cupón activo.',
          'Pasos numerados + Datos de prueba concretos (no pongas "ingresa un número", pon "ingresa 18").',
          'Resultado Esperado verificable: Mensaje exacto, cambio de estado o registro creado.',
        ],
      },
      {
        title: '2. Partición de Equivalencia (EP) y Valores Límite (BVA)',
        body: 'Imagina un campo de Edad para registrarse que acepta entre 18 y 65 años inclusive:',
        bullets: [
          'Particiones válidas: [18..65] (basta probar un representante típico como 30).',
          'Particiones inválidas: [< 18], [> 65], [vacío / texto / decimal].',
          'Valores Límite (donde fallan el 70% de los devs por usar > en vez de >=): 17 (inválido), 18 (válido), 19 (válido), 64 (válido), 65 (válido), 66 (inválido).',
        ],
        codeExample: {
          language: 'text',
          caption: 'Matriz mínima de Valores Límite para rango [18..65]',
          code: 'Límite inferior:  17 (Rechaza) | 18 (Acepta) | 19 (Acepta)\nLímite superior:  64 (Acepta)  | 65 (Acepta) | 66 (Rechaza)\nNegativos/Tipo:   0, -1, "abc", vacío (Rechazan)',
        },
      },
    ],
    practiceSteps: [
      'En el Laboratorio de Valores Límite debajo, interactúa con el validador de "Solicitud de Crédito (Edad 18-65 y Monto $500-$10,000)".',
      'Prueba los valores frontera exactos directamente en el simulador para descubrir en qué límite tiene un bug de implementación (off-by-one).',
      'Selecciona la respuesta correcta del diagnóstico para completar el laboratorio.',
    ],
    labType: 'boundary-lab',
    labTitle: 'Laboratorio 2: Valores Límite (Boundary Value Analysis)',
    labDescription: 'Prueba inputs en el formulario del simulador y descubre dónde el desarrollador escribió mal la condición de borde.',
    toolIds: ['jira'],
    quiz: [
      {
        id: 'q2-1',
        question: 'Un campo acepta contraseñas de 8 a 20 caracteres inclusive. ¿Cuál set representa mejor los valores límite críticos?',
        options: [
          '1, 10, 50',
          '7, 8, 9, 19, 20, 21',
          '8, 12, 16, 20',
          '0, 8, 20, 100',
        ],
        correctIndex: 1,
        explanation: 'BVA evalúa justo debajo, en el límite exacto y justo encima de cada frontera: 7/8/9 y 19/20/21.',
      },
    ],
  },
  {
    id: 'basic-3-bug-report',
    level: 'basic',
    order: 3,
    title: 'Reporte de Bugs Profesional & Bug Hunt',
    subtitle: 'Severidad vs Prioridad, pasos reproducibles y cacería de defectos reales.',
    durationMinutes: 25,
    xp: 150,
    objectives: [
      'Diferenciar Severidad (impacto técnico) de Prioridad (urgencia de negocio).',
      'Escribir títulos accionables usando el patrón [Módulo] Qué ocurre + Cuándo.',
      'Detectar defectos funcionales, de cálculo y de UI en una aplicación real.',
    ],
    sections: [
      {
        title: '1. Severidad vs Prioridad (pregunta clásica de entrevista)',
        body: 'No confundas qué tan grave rompe el sistema con qué tan rápido debe arreglarse:',
        bullets: [
          'Alta Severidad / Baja Prioridad: La página de "Términos legales de 2019" arroja error 500, pero casi nadie entra ahí.',
          'Baja Severidad / Alta Prioridad: El logo de la empresa en la portada tiene un error ortográfico el día del lanzamiento.',
          'Alta Severidad / Alta Prioridad (Blocker): El botón "Pagar" cobra doble o falla en producción.',
        ],
      },
      {
        title: '2. Plantilla de Bug Report que los Devs agradecen',
        body: 'Un buen reporte evita el ping-pong de "¿cómo lo reproduzco?":',
        codeExample: {
          language: 'markdown',
          caption: 'Estructura ideal de un ticket de bug',
          code: 'Título: [Checkout] El total no descuenta el cupón QA10 al cambiar cantidad\nAmbiente: Web Chrome 131 / Staging / Usuario demo@qa.dev\nPasos:\n1. Agregar 1 producto de $100 al carrito\n2. Aplicar cupón "QA10"\n3. Aumentar cantidad a 2\nResultado Actual: El total muestra $190 en lugar de $180\nResultado Esperado: Debe recalcular el 10% sobre $200 ($180)\nEvidencia: Captura + Network response 200 OK',
        },
      },
    ],
    practiceSteps: [
      'Abre la mini-tienda "QA Store Checkout" dentro del Laboratorio 3.',
      'Interactúa con cantidades, cupones, formulario de envío y botón de pago para cazar los 4 bugs ocultos.',
      'Marca cada bug encontrado y redacta/selecciona su severidad correcta para completar el reto.',
    ],
    labType: 'bug-hunt',
    labTitle: 'Laboratorio 3: Bug Hunt Sandbox (Mini-Tienda)',
    labDescription: 'Explora esta tienda simulada con 4 defectos intencionales ocultos. ¡Encuéntralos y clasifícalos como QA!',
    toolIds: ['jira', 'sharex'],
    quiz: [
      {
        id: 'q3-1',
        question: '¿Cuál es un ejemplo de Baja Severidad pero Alta Prioridad?',
        options: [
          'La base de datos se cae al exportar reportes anuales',
          'El nombre de la marca está mal escrito en el banner principal del Home',
          'Falla un tooltip en configuración avanzada de admin',
          'No carga una imagen en el footer de una página deprecada',
        ],
        correctIndex: 1,
        explanation: 'No bloquea funcionalidad técnica (baja severidad), pero daña la imagen de la marca de inmediato (alta prioridad).',
      },
    ],
  },

  // ===================== NIVEL 2: INTERMEDIO =====================
  {
    id: 'mid-1-exploratory-responsive',
    level: 'mid',
    order: 4,
    title: 'Pruebas Exploratorias, DevTools & Responsive QA',
    subtitle: 'Más allá del script: heurísticas de testing, inspección de red y auditoría móvil.',
    durationMinutes: 20,
    xp: 140,
    objectives: [
      'Ejecutar sesiones exploratorias estructuradas (Session-Based Test Management).',
      'Usar Chrome DevTools (Network, Console, Application, Device Toolbar) para diagnosticar la causa raíz.',
      'Detectar fallos responsivos de overflow horizontal, contraste y tap targets en móvil.',
    ],
    sections: [
      {
        title: '1. ¿Qué es el Testing Exploratorio profesional?',
        body: 'No es "picarle a lo loco". Es aprendizaje, diseño de pruebas y ejecución simultánea guiada por un Charter:',
        bullets: [
          'Charter ejemplo: "Explorar el flujo de perfil durante 30 min variando tamaños de pantalla e imágenes corruptas para detectar errores de validación y layout".',
          'Heurística CRUD: Crea, Lee, Actualiza, Elimina y repite con doble clic o botón Atrás del navegador.',
          'Heurística Interrupciones: ¿Qué pasa si pierdes red (Offline en DevTools) justo al guardar?',
        ],
      },
      {
        title: '2. Chrome DevTools: Tu superpoder como Mid QA',
        body: 'Cuando ves un fallo visual en pantalla, abre F12 antes de reportar:',
        bullets: [
          'Console: Captura errores JavaScript no manejados (`TypeError`, `ReferenceError`).',
          'Network: Revisa si el error es del Frontend o un HTTP 400/500 del Backend y copia el cURL para el dev.',
          'Device Toolbar (Ctrl+Shift+M): Prueba anchos críticos (375px iPhone, 768px Tablet, 1440px Desktop) buscando scroll horizontal indeseado.',
        ],
      },
    ],
    practiceSteps: [
      'Inicia la auditoría interactiva en el Laboratorio 4.',
      'Alterna entre vistas Mobile (375px) y Desktop, y revisa los logs de Console y Network del simulador.',
      'Identifica los 3 problemas reales (layout overflow, API 500 silencioso y error de consola) para aprobar.',
    ],
    labType: 'ux-audit',
    labTitle: 'Laboratorio 4: Auditoría DevTools & Responsive',
    labDescription: 'Inspecciona una vista de perfil simulada usando pestañas de Viewport, Console y Network como en Chrome DevTools.',
    toolIds: ['chrome-devtools', 'responsively'],
    quiz: [
      {
        id: 'q4-1',
        question: 'El usuario hace clic en "Guardar" y la pantalla se queda cargando infinitamente. ¿Qué pestaña de DevTools revisas primero?',
        options: [
          'Memory -> Heap Snapshot',
          'Network y Console para ver si la petición falló o hubo una excepción JS',
          'Performance Insights',
          'Security -> Certificates',
        ],
        correctIndex: 1,
        explanation: 'Network muestra si la API devolvió 500/timeout/CORS y Console muestra si una excepción JS impidió quitar el spinner.',
      },
    ],
  },
  {
    id: 'mid-2-api-testing',
    level: 'mid',
    order: 5,
    title: 'Testing de APIs REST con HTTP, JSON y Postman',
    subtitle: 'Valida el backend directamente: verbos, códigos de estado, auth y aserciones automáticas.',
    durationMinutes: 25,
    xp: 160,
    objectives: [
      'Dominar verbos HTTP (GET, POST, PUT, DELETE) y códigos de estado (200, 201, 400, 401, 404, 409, 422).',
      'Probar escenarios positivos, negativos, bordes y autorización Bearer Token.',
      'Escribir aserciones automáticas estilo Postman/Playwright API.',
    ],
    sections: [
      {
        title: '1. ¿Por qué probar APIs antes o en paralelo a la UI?',
        body: 'Las pruebas de API son muchísimo más rápidas y estables que las pruebas de interfaz gráfica. Además detectan si una validación solo existe en el frontend (peligroso) y falta en el servidor.',
        bullets: [
          '200 OK / 201 Created: Éxito en lectura o creación de recurso.',
          '400 Bad Request / 422 Unprocessable: Error de validación de datos enviados por el cliente.',
          '401 Unauthorized / 403 Forbidden: Falta token válido o no tienes permisos.',
          '404 Not Found / 409 Conflict: Recurso inexistente o conflicto de estado/stock.',
        ],
      },
      {
        title: '2. Qué validar en cada respuesta (Contrato QA)',
        body: 'No basta con ver un código 200. Verifica siempre 4 dimensiones:',
        codeExample: {
          language: 'javascript',
          caption: 'Ejemplo de Test Script en Postman',
          code: 'pm.test("Status es 201 Created", () => pm.response.to.have.status(201));\npm.test("Tiempo de respuesta < 400ms", () => pm.expect(pm.response.responseTime).to.be.below(400));\npm.test("Total calculado correctamente", () => {\n  const json = pm.response.json();\n  pm.expect(json.total).to.eql(161.98);\n});',
        },
      },
    ],
    practiceSteps: [
      'Usa el API Playground conectado al servidor real de este sitio (`/api/sandbox/...`).',
      'Completa las 4 misiones QA: 1) Consultar productos, 2) Crear una orden válida con cupón QA10 (espera 201), 3) Provocar un 400/422 con datos inválidos, 4) Probar `/api/sandbox/auth-check` con el Bearer Token correcto.',
      'Observa el código HTTP, tiempo en ms y JSON real devuelto por Express.',
    ],
    labType: 'api-playground',
    labTitle: 'Laboratorio 5: API Testing Playground (En vivo)',
    labDescription: 'Envía peticiones HTTP reales contra nuestro backend `/api/sandbox` y completa las 4 misiones de QA API.',
    toolIds: ['postman', 'bruno'],
    quiz: [
      {
        id: 'q5-1',
        question: 'Envías un POST /orders con quantity: -5 y el servidor devuelve 201 Created en lugar de rechazarlo. ¿Qué tipo de bug encontraste?',
        options: [
          'Error de rendimiento',
          'Falta de validación en backend (bug funcional y de seguridad)',
          'Error de CORS',
          'Bug de CSS en el carrito',
        ],
        correctIndex: 1,
        explanation: 'Nunca se debe confiar solo en la validación del frontend; el backend debe rechazar cantidades negativas con 400/422.',
      },
    ],
  },
  {
    id: 'mid-3-sql-qa',
    level: 'mid',
    order: 6,
    title: 'SQL para QA: Validación de Datos e Integridad',
    subtitle: 'Verifica que lo que ves en pantalla coincida exactamente con la base de datos.',
    durationMinutes: 25,
    xp: 160,
    objectives: [
      'Consultar y cruzar tablas con SELECT, WHERE, JOIN, GROUP BY y HAVING.',
      'Detectar registros huérfanos, correos duplicados y montos inconsistentes.',
      'Comprobar efectos secundarios tras operaciones CRUD en API o UI.',
    ],
    sections: [
      {
        title: '1. ¿Por qué un QA Mid necesita SQL?',
        body: 'A veces la UI dice "¡Pago exitoso!", pero en la base de datos la orden quedó en `pending`, se guardó duplicada o el monto no cuadra con la tabla `payments`.',
        bullets: [
          'Detectar duplicados: `GROUP BY email HAVING COUNT(*) > 1`.',
          'Detectar huérfanos (integridad rota): `LEFT JOIN users ON orders.user_id = users.id WHERE users.id IS NULL`.',
          'Auditar montos: comparar `orders.total` vs `payments.amount`.',
        ],
      },
    ],
    practiceSteps: [
      'Tienes acceso en el Laboratorio 6 a una base SQLite real con tablas `users`, `orders` y `payments`.',
      'Ejecuta consultas SELECT reales para responder las 3 misiones de auditoría (encontrar correo duplicado, orden huérfana sin usuario y pago con monto distinto a la orden).',
      'Puedes usar los botones de plantilla o escribir tus propias queries SQL.',
    ],
    labType: 'sql-lab',
    labTitle: 'Laboratorio 6: Consola SQL QA (Base de Datos Real)',
    labDescription: 'Ejecuta consultas SQL reales en vivo contra el motor SQLite del servidor para auditar anomalías de datos.',
    toolIds: ['dbeaver'],
    quiz: [
      {
        id: 'q6-1',
        question: '¿Qué cláusula SQL te permite encontrar correos electrónicos repetidos en la tabla users?',
        options: [
          'ORDER BY email DESC',
          'GROUP BY email HAVING COUNT(*) > 1',
          'WHERE email IS NOT NULL',
          'INNER JOIN users',
        ],
        correctIndex: 1,
        explanation: 'GROUP BY agrupa por correo y HAVING COUNT(*) > 1 filtra solo aquellos que aparecen más de una vez.',
      },
    ],
  },

  // ===================== NIVEL 3: AVANZADO =====================
  {
    id: 'adv-1-locators',
    level: 'advanced',
    order: 7,
    title: 'Selectores Robustos: DOM, CSS y Accessibility Locators',
    subtitle: 'El secreto #1 para eliminar tests flaky: elige selectores resistentes al cambio.',
    durationMinutes: 20,
    xp: 170,
    objectives: [
      'Entender la jerarquía de resiliencia de selectores (Role/Label -> data-testid -> CSS -> XPath).',
      'Evitar selectores frágiles dependientes de clases CSS de diseño o índices posicionales.',
      'Probar selectores en tiempo real sobre un DOM de ejemplo.',
    ],
    sections: [
      {
        title: '1. Jerarquía de Oro para Selectores (Playwright / Testing Library)',
        body: 'El 60% de los tests automatizados fallan sin haber un bug real porque usaron un selector frágil como `div > div:nth-child(3) > button.bg-blue-500`.',
        bullets: [
          '1° Preferidos (Orientados al usuario): `getByRole("button", { name: "Pagar" })`, `getByLabel("Correo")`. Además validan accesibilidad.',
          '2° Contrato explícito QA-Dev: `[data-testid="checkout-submit"]`. No cambia aunque cambie el texto o el CSS.',
          '3° Evitar: XPaths absolutos (`/html/body/div[2]/...`) o clases utilitarias de Tailwind/CSS.',
        ],
      },
    ],
    practiceSteps: [
      'En el Laboratorio 7 verás un bloque DOM simulado de un formulario de Login & Compra.',
      'Escribe selectores CSS reales (ej. `[data-testid="submit-order"]` o `#email-input`) y evalúa al instante qué elementos coinciden y qué puntuación de estabilidad obtienen.',
      'Completa los 3 desafíos de selectores robustos.',
    ],
    labType: 'locator-lab',
    labTitle: 'Laboratorio 7: Inspector de Selectores Robustos',
    labDescription: 'Prueba selectores CSS sobre un DOM interactivo y recibe feedback inmediato de unicidad y resiliencia.',
    toolIds: ['playwright', 'vscode'],
    quiz: [
      {
        id: 'q7-1',
        question: '¿Cuál de estos selectores es MÁS resistente si el equipo rediseña los estilos visuales con nuevas clases CSS?',
        options: [
          'div.card > button.btn-primary.mt-4',
          '/html/body/main/section[1]/button[2]',
          '[data-testid="confirm-purchase"]',
          'button:nth-of-type(3)',
        ],
        correctIndex: 2,
        explanation: 'Un atributo `data-testid` dedicado para pruebas es independiente de clases CSS visuales y del orden en el DOM.',
      },
    ],
  },
  {
    id: 'adv-2-playwright-pom',
    level: 'advanced',
    order: 8,
    title: 'Automatización Moderna con Playwright & Page Object Model',
    subtitle: 'Escribe tests E2E mantenibles, sin sleeps fijos y listos para crecer.',
    durationMinutes: 30,
    xp: 200,
    objectives: [
      'Sustituir `waitForTimeout(5000)` por Web-First Assertions con auto-waiting.',
      'Estructurar pruebas con Page Object Model (POM) para evitar duplicación.',
      'Instalar Playwright en tu propio equipo con Node.js y VS Code.',
    ],
    sections: [
      {
        title: '1. Instalación local en tu máquina (Guía rápida)',
        body: 'Si quieres practicar localmente en tu PC además de usar los laboratorios del sitio:',
        codeExample: {
          language: 'bash',
          caption: 'Comandos para crear tu proyecto Playwright desde cero',
          code: '# 1. Instala Node.js LTS desde https://nodejs.org/\n# 2. Crea una carpeta e inicializa Playwright:\nmkdir mi-suite-qa && cd mi-suite-qa\nnpm init playwright@latest\n# 3. Ejecuta las pruebas en modo visual UI:\nnpx playwright test --ui',
        },
      },
      {
        title: '2. Patrón Page Object Model (POM) + Web-First Assertions',
        body: 'Separa la representación de la página (locators y acciones) de las aserciones de cada test:',
        codeExample: {
          language: 'typescript',
          caption: 'LoginPage.ts + login.spec.ts limpio y sin sleeps',
          code: 'export class LoginPage {\n  constructor(private page: Page) {}\n  async login(email: string, pass: string) {\n    await this.page.getByLabel("Correo").fill(email);\n    await this.page.getByLabel("Contraseña").fill(pass);\n    await this.page.getByRole("button", { name: "Entrar" }).click();\n  }\n}\n\n// En el spec:\nawait expect(page.getByText("Bienvenido")).toBeVisible();',
        },
        tip: 'Nunca pongas `page.waitForTimeout(3000)`: vuelve lenta toda la suite y sigue fallando si la red tarda 3.1s.',
      },
    ],
    practiceSteps: [
      'En el Laboratorio 8 revisa un test Playwright con 4 malas prácticas típicas (sleep fijo, selector frágil, aserción sin await, lógica repetida).',
      'Selecciona la refactorización correcta línea por línea para convertirlo en un spec Playwright + POM profesional.',
    ],
    labType: 'playwright-builder',
    labTitle: 'Laboratorio 8: Refactorizador Playwright + POM',
    labDescription: 'Transforma un test lento y flaky en un test Playwright moderno con auto-waiting y Page Object Model.',
    toolIds: ['nodejs', 'vscode', 'playwright'],
    quiz: [
      {
        id: 'q8-1',
        question: '¿Por qué `await expect(locator).toBeVisible()` es mejor que `expect(await locator.isVisible()).toBe(true)`?',
        options: [
          'No hay diferencia alguna',
          'Porque `expect(locator)` reintenta automáticamente hasta el timeout (auto-waiting), evitando flakiness',
          'Porque solo funciona en Firefox',
          'Porque desactiva JavaScript',
        ],
        correctIndex: 1,
        explanation: '`isVisible()` evalúa una sola vez al instante; las Web-First Assertions reintentan hasta que el elemento aparece o vence el timeout.',
      },
    ],
  },
  {
    id: 'adv-3-cicd-pipelines',
    level: 'advanced',
    order: 9,
    title: 'CI/CD para QA: GitHub Actions, Docker y Reportes',
    subtitle: 'Integra tus pruebas en cada Pull Request con sharding paralelo y artefactos.',
    durationMinutes: 25,
    xp: 180,
    objectives: [
      'Configurar un pipeline en GitHub Actions que corra Unit -> API -> Playwright E2E.',
      'Acelerar suites grandes con `--shard=1/4` y caché de dependencias.',
      'Publicar reportes HTML / Allure y trazas únicamente cuando fallan tests.',
    ],
    sections: [
      {
        title: '1. Estrategia de Gates en CI/CD',
        body: 'No corras toda la regresión E2E de 40 minutos en cada commit sin orden. Usa capas progresivas:',
        bullets: [
          'En cada PR (Feedback en < 5 min): Lint + Unit Tests + API Contract Tests + Smoke E2E.',
          'En merge a main / Nightly: Regresión completa dividida en shards paralelos + Cross-browser.',
          'Artefactos: Sube `playwright-report/` y `trace.zip` con `if: always()` o `if: failure()` para depurar sin reproducir manualmente.',
        ],
      },
    ],
    practiceSteps: [
      'Inspecciona el archivo `.github/workflows/qa.yml` roto en el Laboratorio 9.',
      'Detecta y corrige los 4 errores de configuración (falta instalar navegadores Playwright, falta `--ci`, no sube artefactos cuando falla y orden incorrecto).',
    ],
    labType: 'cicd-debugger',
    labTitle: 'Laboratorio 9: Depurador de Pipeline CI/CD',
    labDescription: 'Repara un workflow de GitHub Actions con errores reales de ejecución para suites de QA.',
    toolIds: ['git', 'docker', 'allure', 'playwright'],
    quiz: [
      {
        id: 'q9-1',
        question: '¿Qué opción de GitHub Actions asegura que el reporte de Playwright se suba incluso cuando un test falla?',
        options: [
          'run: true',
          'if: always() en el paso actions/upload-artifact',
          'continue-on-error: false',
          'needs: deploy',
        ],
        correctIndex: 1,
        explanation: 'Por defecto GitHub Actions salta los pasos siguientes cuando un paso previo falla; `if: always()` garantiza guardar el reporte.',
      },
    ],
  },

  // ===================== NIVEL 4: SENIOR =====================
  {
    id: 'sen-1-performance',
    level: 'senior',
    order: 10,
    title: 'Pruebas de Performance, Carga y Estrés (k6 & JMeter)',
    subtitle: 'Mide p95/p99, throughput y encuentra cuellos de botella antes del Black Friday.',
    durationMinutes: 25,
    xp: 220,
    objectives: [
      'Diferenciar Load Test, Stress Test, Spike Test y Soak Test.',
      'Interpretar percentiles (p95, p99) en lugar de promedios engañosos.',
      'Definir Thresholds / SLAs en k6 y diagnosticar saturación de BD o CPU.',
    ],
    sections: [
      {
        title: '1. ¿Por qué el promedio miente en Performance?',
        body: 'Si 95 usuarios tardan 100ms y 5 usuarios tardan 8,000ms, el promedio es ~495ms y parece aceptable, pero 1 de cada 20 clientes esperó 8 segundos.',
        bullets: [
          'p95 <= 400ms: El 95% de las peticiones responden en 400ms o menos.',
          'Load Test: Carga esperada normal de producción (ej. 200 VUs durante 15 min).',
          'Stress / Spike Test: Subir más allá del límite o con picos bruscos para ver si el sistema degrada con gracia o colapsa.',
          'Soak (Endurance): Carga moderada por horas para cazar memory leaks.',
        ],
        codeExample: {
          language: 'javascript',
          caption: 'Script básico en Grafana k6 con Thresholds',
          code: 'import http from "k6/http";\nimport { check } from "k6";\nexport const options = {\n  vus: 50,\n  duration: "2m",\n  thresholds: {\n    http_req_duration: ["p(95)<350"],\n    http_req_failed: ["rate<0.01"],\n  },\n};\nexport default function () {\n  const res = http.get("https://api.tuapp.com/products");\n  check(res, { "status 200": (r) => r.status === 200 });\n}',
        },
      },
    ],
    practiceSteps: [
      'En el Laboratorio 10 usa los controles deslizantes de Usuarios Virtuales (VUs) y Tiempo de Ramp-up.',
      'Observa en la gráfica simulada cómo reaccionan la latencia p95, el Throughput (RPS) y la tasa de error.',
      'Responde el diagnóstico Senior sobre qué componente del sistema es el cuello de botella.',
    ],
    labType: 'perf-simulator',
    labTitle: 'Laboratorio 10: Simulador de Carga & Diagnóstico p95',
    labDescription: 'Ajusta VUs y observa métricas en tiempo real para detectar el punto de quiebre y su causa raíz.',
    toolIds: ['k6', 'jmeter'],
    quiz: [
      {
        id: 'q10-1',
        question: 'Durante una prueba de carga de 6 horas constantes (Soak Test), la latencia es estable las primeras 3h pero la memoria RAM sube sin parar hasta reiniciar el pod. ¿Qué encontraste?',
        options: ['Error de DNS', 'Memory Leak (fuga de memoria)', 'Falta de índice en frontend', 'Spike de tráfico'],
        correctIndex: 1,
        explanation: 'Las fugas de memoria solo suelen manifestarse en pruebas prolongadas (Soak Testing).',
      },
    ],
  },
  {
    id: 'sen-2-security-a11y',
    level: 'senior',
    order: 11,
    title: 'Seguridad QA (OWASP Top 10) & Accesibilidad WCAG',
    subtitle: 'Detecta IDOR, XSS, SQLi y barreras de accesibilidad como parte natural del QA.',
    durationMinutes: 25,
    xp: 220,
    objectives: [
      'Probar controles de acceso rotos (IDOR) y entradas peligrosas (XSS / SQL Injection).',
      'Verificar cabeceras HTTP de seguridad y cookies HttpOnly/Secure.',
      'Auditar contraste, navegación por teclado y etiquetas semánticas WCAG 2.2.',
    ],
    sections: [
      {
        title: '1. Pruebas de Seguridad que todo QA Senior ejecuta',
        body: 'No necesitas ser pentester para evitar vulnerabilidades críticas en tu producto:',
        bullets: [
          'IDOR (Broken Object Level Auth): Logueado como Usuario A (`/api/orders/101`), cambia el ID a `102` (de Usuario B). Si devuelve 200 en vez de 403/404, es una brecha crítica.',
          'XSS (Cross-Site Scripting): Prueba ingresar `<img src=x onerror=alert(1)>` en nombres o comentarios y verifica que se escape al renderizar.',
          'Cookies de sesión: Deben tener `HttpOnly`, `SameSite` y `Secure` en producción.',
        ],
      },
      {
        title: '2. Accesibilidad (A11y) como estándar de calidad',
        body: 'Prueba navegar tu flujo principal usando solo la tecla Tab, Shift+Tab y Enter:',
        bullets: [
          'Todo `<input>` debe tener un `<label>` asociado o `aria-label`.',
          'Contraste mínimo de texto normal: 4.5:1 (WCAG AA).',
          'Foco visible claro en botones y enlaces.',
        ],
      },
    ],
    practiceSteps: [
      'Revisa los 4 hallazgos de código/API en el Laboratorio 11 (un endpoint con IDOR, un template con XSS, una cookie insegura y un botón inaccesible).',
      'Aplica la remediación correcta para cada caso y supera la auditoría.',
    ],
    labType: 'security-audit',
    labTitle: 'Laboratorio 11: Auditoría OWASP & WCAG',
    labDescription: 'Analiza vulnerabilidades reales de seguridad y accesibilidad y selecciona la corrección adecuada.',
    toolIds: ['owasp-zap', 'axe-devtools'],
    quiz: [
      {
        id: 'q11-1',
        question: 'Un usuario autenticado cambia `/api/invoices/500` por `/api/invoices/501` en Postman y descarga la factura de otro cliente. ¿Qué vulnerabilidad OWASP es?',
        options: [
          'Broken Access Control (IDOR)',
          'Cross-Site Request Forgery',
          'Clickjacking',
          'Denial of Service',
        ],
        correctIndex: 0,
        explanation: 'IDOR (Insecure Direct Object Reference) forma parte de Broken Access Control (#1 en OWASP Top 10).',
      },
    ],
  },
  {
    id: 'sen-3-qa-strategy',
    level: 'senior',
    order: 12,
    title: 'Estrategia QA Senior, Shift-Left & Métricas DORA',
    subtitle: 'Liderazgo técnico, arquitectura de calidad y decisiones Go/No-Go en producción.',
    durationMinutes: 25,
    xp: 250,
    objectives: [
      'Diseñar una Estrategia de Testing alineada al riesgo del negocio (Test Trophy / Pyramid).',
      'Medir calidad con métricas saludables (DORA, Escaped Defects, Flaky Rate) sin caer en métricas vanidosas (ej. "cantidad de bugs reportados").',
      'Tomar decisiones ejecutivas de Go / No-Go con mitigaciones reales (Feature Flags, Canary).',
    ],
    sections: [
      {
        title: '1. Del "Gatekeeper" al "Quality Enabler"',
        body: 'Un QA Junior busca bugs al final; un QA Senior diseña el sistema para que todo el equipo entregue calidad rápido y con confianza:',
        bullets: [
          'Shift-Left: Pair testing con devs antes de abrir PR, contratos de API, datos de prueba reproducibles.',
          'Shift-Right: Monitoreo sintético, alertas de error rate, Feature Flags para apagar funciones sin rollback traumático.',
          'Métricas que importan: Tasa de defectos escapados a producción, tiempo de feedback en CI, tasa de flaky tests (< 2%) y MTTR.',
        ],
      },
    ],
    practiceSteps: [
      'Enfrenta 3 escenarios críticos de liderazgo QA en el Laboratorio 12 (lanzamiento con bug medio vs blocker, suite E2E lenta de 50 min y bug recurrente en producción).',
      'Elige la decisión estratégica con mejor balance entre riesgo de negocio, velocidad y calidad técnica.',
    ],
    labType: 'senior-decision',
    labTitle: 'Laboratorio 12: Simulador de Decisiones Senior QA',
    labDescription: 'Resuelve 3 casos reales de QA Lead / Staff con criterios de negocio, riesgo y arquitectura.',
    toolIds: ['jira', 'playwright', 'k6', 'owasp-zap'],
    quiz: [
      {
        id: 'q12-1',
        question: '¿Cuál es una métrica tóxica o contraproducente para evaluar el desempeño de un equipo QA?',
        options: [
          'Escaped Defect Rate (bugs que llegan a producción)',
          'Número bruto de bugs reportados por semana como cuota individual',
          'Tiempo promedio de ejecución del pipeline CI',
          'Porcentaje de tests flaky en la rama principal',
        ],
        correctIndex: 1,
        explanation: 'Medir por cantidad de bugs fomenta reportar trivialidades, duplicados y genera fricción artificial con desarrollo en lugar de prevenir defectos.',
      },
    ],
  },
];
