import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Code2,
  GitBranch,
  ShieldAlert,
  Sparkles,
  Target,
} from 'lucide-react';
import { PracticeFeedback } from '../PracticeFeedback';

interface LabProps {
  completed: boolean;
  onComplete: () => void;
  onOutcome?: (outcome: 'sad' | 'excited' | null) => void;
}

// =========================================================================
// LAB 7: Live DOM Selector & Locator Stability Tester
// =========================================================================
export function LocatorLab({ completed, onComplete, onOutcome }: LabProps) {
  const domRef = useRef<HTMLDivElement>(null);
  const [selector, setSelector] = useState('[data-testid="submit-order"]');
  const [matchCount, setMatchCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [solved, setSolved] = useState<string[]>([]);

  useEffect(() => {
    const root = domRef.current;
    if (!root) return;
    root.querySelectorAll('[data-lab-hit]').forEach((el) => el.removeAttribute('data-lab-hit'));

    if (!selector.trim()) {
      setMatchCount(0);
      setError(null);
      return;
    }

    try {
      const nodes = root.querySelectorAll(selector);
      setMatchCount(nodes.length);
      setError(null);
      nodes.forEach((n) => n.setAttribute('data-lab-hit', 'true'));

      if (nodes.length === 1) {
        const el = nodes[0];
        const testId = el.getAttribute('data-testid');
        const id = el.getAttribute('id');
        const stable = !selector.includes('nth-child') && !selector.includes('bg-');
        if (stable && testId === 'submit-order') {
          setSolved((p) => (p.includes('c1') ? p : [...p, 'c1']));
        }
        if (stable && (id === 'qa-email' || selector.includes('email'))) {
          setSolved((p) => (p.includes('c2') ? p : [...p, 'c2']));
        }
        if (stable && testId === 'coupon-input') {
          setSolved((p) => (p.includes('c3') ? p : [...p, 'c3']));
        }
      }
    } catch {
      setMatchCount(0);
      setError('Selector CSS inválido.');
    }
  }, [selector]);

  useEffect(() => {
    if (solved.length >= 3) {
      onOutcome?.('excited');
      if (!completed) onComplete();
    } else if (error || (selector.trim() && (matchCount !== 1 || isBrittle))) {
      onOutcome?.('sad');
    } else {
      onOutcome?.(null);
    }
  }, [solved.length, completed, onComplete, onOutcome, error, selector, matchCount]);

  const isBrittle =
    selector.includes('nth-child') ||
    selector.includes('nth-of-type') ||
    selector.includes('bg-') ||
    selector.includes('text-');

  const stabilityMsg = isBrittle
    ? 'Frágil: depende de estilos CSS o posición en el DOM.'
    : selector.includes('data-testid') || selector.includes('#') || selector.includes('aria-label')
      ? 'Excelente: selector estable e independiente del diseño.'
      : 'Aceptable, pero prefiere data-testid, id o atributos de accesibilidad.';

  const locatorErrorFeedback = (() => {
    if (!selector.trim()) return null;
    if (error) {
      return {
        title: 'Selector CSS con sintaxis inválida',
        whyWrong:
          'El selector tiene un error de sintaxis CSS (como comillas sin cerrar, corchetes incompletos o caracteres inválidos) y `querySelectorAll` no puede evaluarlo.',
        howToImprove:
          'Usa sintaxis CSS válida como `[data-testid="submit-order"]` o `#qa-email` y verifica que las comillas y corchetes cierren correctamente.',
      };
    }
    if (matchCount === 0) {
      return {
        title: 'El selector no encontró ningún elemento (0 coincidencias)',
        whyWrong:
          'En una prueba E2E real, este selector provocaría un error de Timeout esperando un elemento que no existe en el DOM.',
        howToImprove:
          'Revisa los atributos reales del panel "DOM Bajo Inspección": prueba `#qa-email`, `[data-testid="coupon-input"]` o `[data-testid="submit-order"]`.',
      };
    }
    if (matchCount > 1) {
      return {
        title: `Selector ambiguo (${matchCount} coincidencias)`,
        whyWrong:
          `Coincide con ${matchCount} elementos distintos. En Playwright esto lanza un "Strict Mode Violation" o hace clic en el elemento equivocado.`,
        howToImprove:
          'Haz el selector único (1 sola coincidencia) usando `id` o `data-testid` en vez de selectores genéricos como `button` o `input`.',
      };
    }
    if (isBrittle) {
      return {
        title: 'Selector frágil ante cambios de diseño o estructura',
        whyWrong:
          'Aunque hoy coincide con 1 elemento, depende de clases visuales (`bg-*`, `text-*`) o posición (`nth-child`). Cualquier rediseño romperá el test sin que exista un bug real.',
        howToImprove:
          'Reemplázalo por un contrato estable de QA como `[data-testid="..."]` o `#id` para que el test sobreviva a cambios de estilos.',
      };
    }
    return null;
  })();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 space-y-3">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
            Escribe un selector CSS para inspeccionar el DOM:
          </label>
          <input
            type="text"
            value={selector}
            onChange={(e) => setSelector(e.target.value)}
            placeholder='Ej: [data-testid="submit-order"]'
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-950 text-emerald-300 text-xs font-mono"
          />

          <div className="flex flex-wrap gap-2 text-xs">
            <span
              className={`px-2.5 py-1 rounded-lg font-bold ${
                matchCount === 1
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
              }`}
            >
              Coincidencias: {matchCount} {matchCount === 1 ? '(Único)' : '(Debe ser 1)'}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {error ?? stabilityMsg}
            </span>
          </div>

          {locatorErrorFeedback && (
            <PracticeFeedback
              status="error"
              title={locatorErrorFeedback.title}
              whyWrong={locatorErrorFeedback.whyWrong}
              howToImprove={locatorErrorFeedback.howToImprove}
            />
          )}

          <div className="space-y-1.5 text-xs pt-2">
            <p className="font-bold text-slate-700 dark:text-slate-300">
              Desafíos ({completed ? '3/3' : `${solved.length}/3`}):
            </p>
            <div className={solved.includes('c1') || completed ? 'text-emerald-600 font-semibold' : 'text-slate-500'}>
              1. Selecciona de forma estable el botón Pagar (<code>[data-testid=&quot;submit-order&quot;]</code>)
            </div>
            <div className={solved.includes('c2') || completed ? 'text-emerald-600 font-semibold' : 'text-slate-500'}>
              2. Selecciona el input de correo (<code>#qa-email</code>)
            </div>
            <div className={solved.includes('c3') || completed ? 'text-emerald-600 font-semibold' : 'text-slate-500'}>
              3. Selecciona el campo de cupón (<code>[data-testid=&quot;coupon-input&quot;]</code>)
            </div>
          </div>
        </div>

        <div
          ref={domRef}
          className="lg:col-span-6 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-3 [&_[data-lab-hit='true']]:ring-4 [&_[data-lab-hit='true']]:ring-amber-400"
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Target className="h-3.5 w-3.5" /> DOM Bajo Inspección
          </p>
          <div>
            <label htmlFor="qa-email" className="block text-xs font-semibold mb-1">
              Correo electrónico
            </label>
            <input
              id="qa-email"
              type="email"
              readOnly
              value="qa@empresa.com"
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Cupón promocional</label>
            <input
              data-testid="coupon-input"
              type="text"
              readOnly
              value="QA10"
              className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-xs font-semibold"
            >
              Cancelar
            </button>
            <button
              type="button"
              data-testid="submit-order"
              className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
            >
              Pagar Pedido
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// LAB 8: Playwright + POM Refactor Builder
// =========================================================================
export function PlaywrightBuilderLab({ completed, onComplete, onOutcome }: LabProps) {
  const steps = [
    {
      id: 'p1',
      bad: 'await page.waitForTimeout(4000); // Esperando a que aparezca el toast',
      question: '¿Cómo reemplazas este sleep fijo para eliminar flakiness y lentitud?',
      options: [
        'await page.waitForTimeout(10000);',
        'await expect(page.getByText("Orden confirmada")).toBeVisible();',
        'setTimeout(() => {}, 4000);',
      ],
      correct: 1,
      correctNote: 'Correcto: `expect(locator).toBeVisible()` espera solo lo necesario y reintenta automáticamente hasta el timeout.',
      wrongReasons: {
        0: 'Subir `waitForTimeout` a 10000ms hace la suite aún más lenta y sigue fallando si la red tarda 10.5s.',
        2: '`setTimeout(() => {}, 4000)` ni siquiera devuelve una Promesa ni detiene la ejecución de Playwright; pasa de inmediato sin esperar.',
      } as Record<number, string>,
      howToImprove: 'Elimina los sleeps fijos (`waitForTimeout`) y espera siempre por una condición observable en pantalla usando Web-First Assertions.',
    },
    {
      id: 'p2',
      bad: 'await page.locator("div.flex > button:nth-child(2)").click();',
      question: '¿Qué locator orientado al usuario es mucho más mantenible?',
      options: [
        'await page.getByRole("button", { name: "Finalizar compra" }).click();',
        'await page.locator("/html/body/div[1]/button[2]").click();',
        'await page.locator(".bg-indigo-600").click();',
      ],
      correct: 0,
      correctNote: 'Correcto: `getByRole` localiza por rol semántico y texto accesible, igual que un usuario real.',
      wrongReasons: {
        1: 'Un XPath absoluto (`/html/body/div[1]/...`) es extremadamente frágil: si se envuelve el botón en otro `div`, todo el test se rompe.',
        2: '`.bg-indigo-600` acopla el test a una clase visual de color; si el diseño cambia a verde o azul oscuro, el selector falla.',
      } as Record<number, string>,
      howToImprove: 'Aplica la jerarquía de Playwright: usa `getByRole`, `getByLabel` o `getByTestId` antes que rutas DOM o clases CSS.',
    },
    {
      id: 'p3',
      bad: 'expect(await page.getByTestId("total").isVisible()).toBe(true);',
      question: '¿Cuál usa Web-First Assertion con auto-retry?',
      options: [
        'expect(page.getByTestId("total").isVisible()).toBeTruthy();',
        'await expect(page.getByTestId("total")).toBeVisible();',
        'if (page.getByTestId("total")) return true;',
      ],
      correct: 1,
      correctNote: 'Correcto: `await expect(locator).toBeVisible()` reintenta automáticamente hasta que el elemento es visible.',
      wrongReasons: {
        0: '`page.getByTestId("total").isVisible()` sin `await` devuelve una Promesa (objeto siempre truthy), así que la aserción pasa incluso si el elemento NO es visible.',
        2: '`page.getByTestId("total")` devuelve un objeto `Locator` que siempre es truthy, aunque no exista en el DOM, y no hace ninguna aserción real.',
      } as Record<number, string>,
      howToImprove: 'Pasa siempre el `Locator` directamente a `await expect(locator)` en lugar de extraer valores booleanos antes de tiempo.',
    },
  ];

  const [selected, setSelected] = useState<Record<string, number>>({});
  const allCorrect = steps.every((s) => selected[s.id] === s.correct);

  function choose(stepId: string, idx: number) {
    const next = { ...selected, [stepId]: idx };
    setSelected(next);
    if (steps.every((s) => next[s.id] === s.correct)) {
      onOutcome?.('excited');
      onComplete();
    } else if (steps.some((s) => next[s.id] !== undefined && next[s.id] !== s.correct)) {
      onOutcome?.('sad');
    } else {
      onOutcome?.(null);
    }
  }

  return (
    <div className="space-y-4">
      {steps.map((st, idx) => {
        const picked = selected[st.id];
        return (
          <div
            key={st.id}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 space-y-2.5"
          >
            <p className="text-xs font-bold text-rose-600 dark:text-rose-400 font-mono">
              Mal patrón #{idx + 1}: {st.bad}
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{st.question}</p>
            <div className="space-y-1.5">
              {st.options.map((opt, i) => {
                const isPicked = picked === i;
                const isRight = i === st.correct;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => choose(st.id, i)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-mono border transition cursor-pointer ${
                      isPicked
                        ? isRight
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 text-emerald-800 dark:text-emerald-300 font-bold'
                          : 'bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-800 dark:text-rose-300'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {picked !== undefined && (
              picked === st.correct ? (
                <PracticeFeedback status="success" title="¡Buen refactor!" message={st.correctNote} />
              ) : (
                <PracticeFeedback
                  status="error"
                  title="Patrón incorrecto"
                  whyWrong={st.wrongReasons[picked]}
                  howToImprove={st.howToImprove}
                />
              )
            )}
          </div>
        );
      })}
      {(allCorrect || completed) && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
          <Code2 className="h-4 w-4" /> ¡Refactor Playwright aprobado sin sleeps ni selectores frágiles!
        </div>
      )}
    </div>
  );
}

// =========================================================================
// LAB 9: CI/CD GitHub Actions Debugger
// =========================================================================
export function CicdDebuggerLab({ completed, onComplete, onOutcome }: LabProps) {
  const issues = [
    {
      id: 'ci1',
      broken: '- run: npm install',
      question: 'En CI/CD queremos instalación reproducible estricta según package-lock.json:',
      fix: 'npm ci',
      options: ['npm update', 'npm ci', 'npm init -y'],
      correctNote: 'Correcto: `npm ci` instala exactamente las versiones fijadas en `package-lock.json` y falla si hay inconsistencias.',
      wrongReasons: {
        'npm update': '`npm update` actualiza dependencias a versiones más nuevas, rompiendo la reproducibilidad entre ejecuciones en CI.',
        'npm init -y': '`npm init -y` crea un `package.json` nuevo en blanco; no instala las dependencias del proyecto.',
      } as Record<string, string>,
      howToImprove: 'En cualquier pipeline CI/CD de Node.js, usa `npm ci` para garantizar builds determinísticos y más rápidos.',
    },
    {
      id: 'ci2',
      broken: '- run: npx playwright test (Falta instalar Chromium/Firefox)',
      question: '¿Qué comando falta justo antes de ejecutar Playwright en un runner Ubuntu limpio?',
      fix: 'npx playwright install --with-deps',
      options: [
        'npx playwright install --with-deps',
        'npm run build-browser',
        'git clone playwright',
      ],
      correctNote: 'Correcto: descarga los binarios de los navegadores y las librerías de sistema requeridas en Linux (`--with-deps`).',
      wrongReasons: {
        'npm run build-browser': 'No es un comando estándar de Playwright y no instala Chromium ni sus dependencias del sistema operativo.',
        'git clone playwright': 'Clonar el repositorio fuente no descarga los binarios compilados de Chromium/Firefox/WebKit ni sus librerías Ubuntu.',
      } as Record<string, string>,
      howToImprove: 'Recuerda que los runners de CI arrancan limpios: además de `npm ci`, Playwright necesita `npx playwright install --with-deps`.',
    },
    {
      id: 'ci3',
      broken: '- uses: actions/upload-artifact@v4 (Sin condición `if:`)',
      question: 'Si un test E2E falla, GitHub Actions omite el upload a menos que agregues:',
      fix: 'if: always()',
      options: ['if: success()', 'if: always()', 'continue-on-error: true'],
      correctNote: 'Correcto: `if: always()` asegura que el reporte HTML y las trazas se suban incluso cuando los tests fallen.',
      wrongReasons: {
        'if: success()': '`if: success()` es el comportamiento por defecto: si un test falla, salta este paso y te quedas sin evidencias ni reporte.',
        'continue-on-error: true': '`continue-on-error: true` enmascara el fallo del paso haciendo que el check quede en verde aunque haya errores; además, no fuerza la ejecución del upload tras un fallo previo.',
      } as Record<string, string>,
      howToImprove: 'Configura `if: always()` o `if: failure()` en los pasos de `upload-artifact` para poder depurar fallos E2E sin tener que reproducirlos localmente.',
    },
  ];

  const [fixes, setFixes] = useState<Record<string, string>>({});
  const allFixed = issues.every((i) => fixes[i.id] === i.fix);

  function pickFix(id: string, val: string) {
    const next = { ...fixes, [id]: val };
    setFixes(next);
    if (issues.every((i) => next[i.id] === i.fix)) {
      onOutcome?.('excited');
      onComplete();
    } else if (issues.some((i) => next[i.id] !== undefined && next[i.id] !== i.fix)) {
      onOutcome?.('sad');
    } else {
      onOutcome?.(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="p-3 rounded-xl bg-slate-950 text-sky-300 font-mono text-xs overflow-x-auto">
        <div className="flex items-center gap-2 text-slate-400 mb-2">
          <GitBranch className="h-4 w-4" /> .github/workflows/qa-pipeline.yml
        </div>
        <pre>{`jobs:
  e2e-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: ${fixes.ci1 || '??? (reparar paso 1)'}
      - run: ${fixes.ci2 || '??? (reparar paso 2)'}
      - run: npx playwright test --shard=1/2
      - uses: actions/upload-artifact@v4
        ${fixes.ci3 || '??? (reparar paso 3)'}
        with:
          name: playwright-report
          path: playwright-report/`}</pre>
      </div>

      <div className="space-y-3">
        {issues.map((issue) => {
          const picked = fixes[issue.id];
          return (
            <div
              key={issue.id}
              className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 space-y-2.5"
            >
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{issue.question}</p>
              <div className="flex flex-wrap gap-2">
                {issue.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => pickFix(issue.id, opt)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono border cursor-pointer ${
                      picked === opt
                        ? opt === issue.fix
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-rose-600 text-white border-rose-600'
                        : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {picked && (
                picked === issue.fix ? (
                  <PracticeFeedback status="success" title="Paso reparado" message={issue.correctNote} />
                ) : (
                  <PracticeFeedback
                    status="error"
                    title="Configuración incorrecta en el pipeline"
                    whyWrong={issue.wrongReasons[picked]}
                    howToImprove={issue.howToImprove}
                  />
                )
              )}
            </div>
          );
        })}
      </div>

      {(allFixed || completed) && (
        <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
          <CheckCircle2 className="h-4 w-4" /> ¡Workflow CI/CD reparado y listo para producción!
        </p>
      )}
    </div>
  );
}

// =========================================================================
// LAB 10: Performance Load Simulator
// =========================================================================
export function PerfSimulatorLab({ completed, onComplete, onOutcome }: LabProps) {
  const [vus, setVus] = useState(150);
  const [dbPool, setDbPool] = useState(50);
  const [diagnosis, setDiagnosis] = useState('');
  const [feedback, setFeedback] = useState<{
    status: 'success' | 'error';
    title: string;
    whyWrong?: string;
    howToImprove?: string;
    message?: string;
  } | null>(null);

  // Simulated curve: collapses when concurrency exceeds DB pool * 8
  const saturationRatio = vus / (dbPool * 8);
  const p95Ms =
    saturationRatio <= 1
      ? Math.round(90 + vus * 0.65)
      : Math.round(350 + Math.pow(saturationRatio - 1, 2) * 2800);
  const errorRate =
    saturationRatio <= 1.05 ? 0.1 : Math.min(68, Number(((saturationRatio - 1.05) * 35).toFixed(1)));
  const rps =
    saturationRatio <= 1
      ? Math.round(vus * 2.1)
      : Math.max(45, Math.round(dbPool * 16 - (saturationRatio - 1) * 140));

  function checkDiagnosis(choice: string) {
    setDiagnosis(choice);
    if (choice === 'pool') {
      setFeedback({
        status: 'success',
        title: '¡Diagnóstico Senior correcto!',
        message:
          'Al aumentar el `Pool de Conexiones BD` o controlar la concurrencia, la latencia p95 regresa por debajo del SLA (< 400ms) y el Error Rate vuelve a 0.1%.',
      });
      onOutcome?.('excited');
      onComplete();
    } else if (choice === 'css') {
      setFeedback({
        status: 'error',
        title: 'Causa raíz incorrecta',
        whyWrong:
          'El tamaño del bundle CSS afecta la descarga inicial en el navegador (FCP/LCP), pero en esta prueba la latencia p95 y los errores del backend colapsan en función de la concurrencia (VUs) frente al Pool de Conexiones BD.',
        howToImprove:
          'Correlaciona los controles del simulador: pon VUs=600 y Pool=50, luego sube el Pool a 100 y observa qué variable desbloquea la latencia p95 y el Throughput.',
      });
      onOutcome?.('sad');
    } else {
      setFeedback({
        status: 'error',
        title: 'Causa raíz incorrecta',
        whyWrong:
          'Si el certificado TLS hubiera expirado, el 100% de las peticiones fallarían desde 1 VU; aquí el sistema funciona bien con 150 VUs y solo colapsa al saturar la concurrencia.',
        howToImprove:
          'Analiza la curva de saturación: un fallo que aparece únicamente al superar cierto umbral de carga simultánea apunta a un recurso finito de backend (como conexiones de BD).',
      });
      onOutcome?.('sad');
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40">
        <div>
          <div className="flex justify-between text-xs font-bold mb-1">
            <span>Usuarios Virtuales (VUs)</span>
            <span className="text-indigo-600 dark:text-indigo-400">{vus} VUs</span>
          </div>
          <input
            type="range"
            min={50}
            max={900}
            step={50}
            value={vus}
            onChange={(e) => setVus(Number(e.target.value))}
            className="w-full accent-indigo-600"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs font-bold mb-1">
            <span>Pool de Conexiones BD</span>
            <span className="text-emerald-600 dark:text-emerald-400">{dbPool} conexiones</span>
          </div>
          <input
            type="range"
            min={20}
            max={120}
            step={10}
            value={dbPool}
            onChange={(e) => setDbPool(Number(e.target.value))}
            className="w-full accent-emerald-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <Activity className="h-3.5 w-3.5" /> Latencia p95 (SLA &lt; 400ms)
          </p>
          <p
            className={`text-2xl font-extrabold mt-1 ${
              p95Ms > 400 ? 'text-rose-500' : 'text-emerald-500'
            }`}
          >
            {p95Ms} ms
          </p>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
          <p className="text-xs text-slate-500">Throughput (RPS)</p>
          <p className="text-2xl font-extrabold mt-1 text-sky-500">{rps} req/s</p>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
          <p className="text-xs text-slate-500">Error Rate (SLA &lt; 1%)</p>
          <p
            className={`text-2xl font-extrabold mt-1 ${
              errorRate >= 1 ? 'text-rose-500' : 'text-emerald-500'
            }`}
          >
            {errorRate}%
          </p>
        </div>
      </div>

      <div className="p-4 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-950/20 space-y-2.5">
        <p className="text-xs font-bold text-slate-900 dark:text-white">
          Diagnóstico Senior: Con 600 VUs y Pool=50 el sistema colapsa (p95 &gt; 1000ms). ¿Cuál es la causa raíz en esta simulación?
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'css', label: 'Tamaño del bundle CSS en el cliente' },
            { id: 'pool', label: 'Saturación del Pool de Conexiones de Base de Datos' },
            { id: 'dns', label: 'Expiración del certificado TLS' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => checkDiagnosis(opt.id)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                diagnosis === opt.id
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {feedback && (
          <PracticeFeedback
            status={feedback.status}
            title={feedback.title}
            whyWrong={feedback.whyWrong}
            howToImprove={feedback.howToImprove}
            message={feedback.message}
          />
        )}
        {completed && !feedback && (
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            Laboratorio de Performance aprobado.
          </p>
        )}
      </div>
    </div>
  );
}

// =========================================================================
// LAB 11: OWASP Security & WCAG Accessibility Audit
// =========================================================================
export function SecurityAuditLab({ completed, onComplete, onOutcome }: LabProps) {
  const cases = [
    {
      id: 'sec1',
      title: '1. Endpoint GET /api/invoices/:id sin verificar dueño',
      snippet: 'const inv = await db.findInvoice(req.params.id); return res.json(inv);',
      options: [
        'Agregar validación `if (inv.userId !== req.authUser.id) return res.status(403)`',
        'Cambiar el método de GET a POST',
        'Comprimir la respuesta con gzip',
      ],
      correct: 0,
      correctNote: 'Correcto: verificar la propiedad del recurso en el backend bloquea la vulnerabilidad IDOR (Broken Access Control).',
      wrongReasons: {
        1: 'Cambiar de GET a POST no protege el endpoint: cualquier atacante autenticado puede enviar un POST con el `id` de otro cliente.',
        2: 'Comprimir con gzip solo reduce el tamaño de transferencia; la factura privada de otro usuario sigue exponiéndose.',
      } as Record<number, string>,
      howToImprove: 'En seguridad OWASP, la autorización siempre debe validarse por objeto en el servidor (`inv.userId === req.authUser.id`).',
    },
    {
      id: 'sec2',
      title: '2. Renderizado de comentario con HTML crudo (XSS)',
      snippet: '<div dangerouslySetInnerHTML={{ __html: userComment }} />',
      options: [
        'Renderizar `{userComment}` como texto escapado por React o sanitizar con DOMPurify',
        'Ocultar el div con CSS',
        'Guardar el comentario en sessionStorage',
      ],
      correct: 0,
      correctNote: 'Correcto: escapar el contenido o sanitizarlo con DOMPurify evita la ejecución de scripts maliciosos (XSS).',
      wrongReasons: {
        1: 'Ocultar el elemento con CSS no impide que el navegador parsee y ejecute payloads `<img onerror=...>` o `<script>`.',
        2: 'Guardar en `sessionStorage` no neutraliza HTML malicioso; al renderizarlo con `dangerouslySetInnerHTML`, el ataque XSS sigue ejecutándose.',
      } as Record<number, string>,
      howToImprove: 'Nunca inyectes HTML sin sanitizar provisto por usuarios; confía en el escape automático de React o usa una librería sanitizadora como DOMPurify.',
    },
    {
      id: 'sec3',
      title: '3. Botón crítico implementado con <div> sin soporte de teclado (WCAG)',
      snippet: '<div className="btn" onClick={pay}>Pagar</div>',
      options: [
        'Usar `<button type="button" onClick={pay}>Pagar</button>` semántico',
        'Agregar `title="click"` al div',
        'Subir el tamaño de letra a 24px',
      ],
      correct: 0,
      correctNote: 'Correcto: `<button>` nativo soporta Tab, Enter, Espacio y es anunciado como botón por lectores de pantalla.',
      wrongReasons: {
        1: 'El atributo `title` solo muestra un tooltip al pasar el mouse; el `<div>` sigue sin recibir foco por teclado (Tab) ni responder a Enter/Espacio.',
        2: 'Aumentar el tamaño de fuente mejora legibilidad visual, pero no convierte un `<div>` en un control operable por teclado ni accesible para lectores de pantalla.',
      } as Record<number, string>,
      howToImprove: 'Usa siempre elementos HTML semánticos nativos (`<button>`, `<a>`, `<label>`) para garantizar navegación por teclado y compatibilidad con lectores de pantalla (WCAG).',
    },
  ];

  const [picks, setPicks] = useState<Record<string, number>>({});
  const allOk = cases.every((c) => picks[c.id] === c.correct);

  function selectFix(id: string, idx: number) {
    const next = { ...picks, [id]: idx };
    setPicks(next);
    if (cases.every((c) => next[c.id] === c.correct)) {
      onOutcome?.('excited');
      onComplete();
    } else if (cases.some((c) => next[c.id] !== undefined && next[c.id] !== c.correct)) {
      onOutcome?.('sad');
    } else {
      onOutcome?.(null);
    }
  }

  return (
    <div className="space-y-4">
      {cases.map((c) => {
        const picked = picks[c.id];
        return (
          <div
            key={c.id}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 space-y-2.5"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400">
              <ShieldAlert className="h-4 w-4" />
              {c.title}
            </div>
            <pre className="p-2.5 rounded-lg bg-slate-950 text-rose-300 font-mono text-xs overflow-x-auto">
              {c.snippet}
            </pre>
            <div className="space-y-1.5">
              {c.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => selectFix(c.id, idx)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs border cursor-pointer ${
                    picked === idx
                      ? idx === c.correct
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 text-emerald-700 dark:text-emerald-300 font-bold'
                        : 'bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-700 dark:text-rose-300'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {picked !== undefined && (
              picked === c.correct ? (
                <PracticeFeedback status="success" title="Remediación correcta" message={c.correctNote} />
              ) : (
                <PracticeFeedback
                  status="error"
                  title="Remediación insuficiente"
                  whyWrong={c.wrongReasons[picked]}
                  howToImprove={c.howToImprove}
                />
              )
            )}
          </div>
        );
      })}
      {(allOk || completed) && (
        <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
          ¡Auditoría OWASP & WCAG superada!
        </p>
      )}
    </div>
  );
}

// =========================================================================
// LAB 12: Senior QA Lead Decision Simulator
// =========================================================================
export function SeniorDecisionLab({ completed, onComplete, onOutcome }: LabProps) {
  const cases = [
    {
      id: 'd1',
      title: 'Escenario 1: Viernes 5 PM, release urgente con bug visual menor en Safari móvil (baja severidad) pero 100% de tests de pagos en verde.',
      options: [
        'Bloquear todo el release hasta el lunes sin hablar con Producto.',
        'Evaluar impacto con PM (Go condicional), documentar el bug menor para el hotfix/siguiente sprint y monitorear métricas tras el deploy.',
        'Borrar los tests de Safari para que el reporte salga 100% verde.',
      ],
      correct: 1,
      why: 'Un Senior QA gestiona riesgo, no dice "No" por dogma: comunica el riesgo exacto, alinea con negocio y asegura monitoreo.',
      wrongReasons: {
        0: 'Bloquear unilateralmente sin evaluar riesgo con Producto convierte a QA en un cuello de botella dogmático ante un bug de baja severidad.',
        2: 'Borrar tests para maquillar el reporte en verde oculta deuda técnica y destruye la confianza en las métricas de calidad.',
      } as Record<number, string>,
      howToImprove: 'Adopta el rol de Quality Enabler: clasifica severidad vs impacto de negocio, documenta la excepción con PM y protege la visibilidad del defecto.',
    },
    {
      id: 'd2',
      title: 'Escenario 2: La suite E2E tarda 55 minutos y falla aleatoriamente en 1 de cada 3 PRs.',
      options: [
        'Re-ejecutar el pipeline 3 veces hasta que pase en verde.',
        'Mover cobertura redundante hacia Unit/API tests (Test Pyramid), poner cuarentena a flaky tests, habilitar sharding paralelo y correr solo Smoke en PR.',
        'Contratar más QA manuales para reemplazar toda la automatización.',
      ],
      correct: 1,
      why: 'El enfoque arquitectónico reduce tiempos de feedback sin sacrificar confianza ni normalizar la fragilidad.',
      wrongReasons: {
        0: 'Re-ejecutar hasta que pase en verde normaliza la fragilidad (flakiness), desperdicia cómputo y hace que los fallos reales sean ignorados.',
        2: 'Reemplazar la automatización por pruebas manuales empeora el tiempo de feedback (de minutos a días) y no escala con el crecimiento del producto.',
      } as Record<number, string>,
      howToImprove: 'Aplica arquitectura de pruebas: pirámide/trofeo de testing, cuarentena activa de flaky tests, paralelización con `--shard` y Smoke Suite rápida en PRs.',
    },
  ];

  const [picks, setPicks] = useState<Record<string, number>>({});
  const allOk = cases.every((c) => picks[c.id] === c.correct);

  function choose(id: string, idx: number) {
    const next = { ...picks, [id]: idx };
    setPicks(next);
    if (cases.every((c) => next[c.id] === c.correct)) {
      onOutcome?.('excited');
      onComplete();
    } else if (cases.some((c) => next[c.id] !== undefined && next[c.id] !== c.correct)) {
      onOutcome?.('sad');
    } else {
      onOutcome?.(null);
    }
  }

  return (
    <div className="space-y-4">
      {cases.map((c) => {
        const picked = picks[c.id];
        return (
          <div
            key={c.id}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 space-y-3"
          >
            <p className="text-sm font-bold text-slate-900 dark:text-white">{c.title}</p>
            <div className="space-y-2">
              {c.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => choose(c.id, idx)}
                  className={`w-full text-left p-3 rounded-xl text-xs border cursor-pointer transition ${
                    picked === idx
                      ? idx === c.correct
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 text-emerald-800 dark:text-emerald-200 font-semibold'
                        : 'bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-800 dark:text-rose-200'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {picked !== undefined && (
              picked === c.correct ? (
                <PracticeFeedback status="success" title="¡Decisión Senior acertada!" message={c.why} />
              ) : (
                <PracticeFeedback
                  status="error"
                  title="Decisión estratégica riesgosa"
                  whyWrong={c.wrongReasons[picked]}
                  howToImprove={c.howToImprove}
                />
              )
            )}
          </div>
        );
      })}
      {(allOk || completed) && (
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center gap-2">
          <Sparkles className="h-4 w-4" /> ¡Criterio Senior QA demostrado!
        </div>
      )}
    </div>
  );
}

// =========================================================================
// LAB 12 (Adv 4): Automation Architecture, ROI & Test Data Lab
// =========================================================================
export function AutomationRoiLab({ completed, onComplete, onOutcome }: LabProps) {
  const decisions = [
    {
      id: 'ar1',
      title: '1. Necesitas validar 40 combinaciones de reglas de impuestos y descuentos.',
      options: [
        '40 tests E2E completos abriendo Chrome desde el login hasta el carrito',
        'Pruebas Unitarias o de API parametrizadas (rápidas y sin navegador)',
        'Hacerlo manualmente cada viernes antes del deploy',
      ],
      correct: 1,
      correctNote: 'Correcto: la lógica combinatoria pertenece a la base de la pirámide (Unit/API), ejecutándose en milisegundos.',
      wrongReasons: {
        0: 'Correr 40 flujos E2E completos en navegador tardaría minutos y sería frágil solo para validar cálculo matemático de reglas.',
        2: 'Validar 40 combinaciones manualmente en cada release es lento, propenso a error humano y tiene bajo retorno.',
      } as Record<number, string>,
      howToImprove: 'Usa la Pirámide de Testing: cubre combinatorias de negocio en Unit/API y reserva E2E para los flujos críticos de usuario.',
    },
    {
      id: 'ar2',
      title: '2. El Test B falla cada vez que corre en paralelo porque depende de que el Test A haya creado antes al usuario "test@qa.com".',
      options: [
        'Forzar `workers: 1` para que toda la suite corra en serie y tarde el triple',
        'Aislar cada test creando sus propios datos únicos vía API/Factory y limpiando su estado',
        'Poner `test.skip()` en el Test B',
      ],
      correct: 1,
      correctNote: 'Correcto: cada test debe ser independiente, crear su propio estado con factories/API y poder correr en cualquier orden o worker.',
      wrongReasons: {
        0: 'Desactivar paralelismo oculta un problema de acoplamiento entre tests y degrada drásticamente el tiempo del pipeline.',
        2: 'Saltar el test con `test.skip()` elimina cobertura sin corregir el problema de aislamiento de datos.',
      } as Record<number, string>,
      howToImprove: 'Aplica Test Isolation: ningún test debe depender del orden ni del estado dejado por otro test.',
    },
    {
      id: 'ar3',
      title: '3. Tus pruebas de Visual Regression fallan todos los días porque el banner muestra la fecha actual ("Hoy: 04 Dic") y un reloj en vivo.',
      options: [
        'Subir la tolerancia de píxeles diferentes al 50% para que todo pase',
        'Enmascarar (mask) el elemento dinámico o congelar el reloj del navegador (`page.clock`) antes de la captura',
        'Eliminar las pruebas visuales por completo',
      ],
      correct: 1,
      correctNote: 'Correcto: enmascarar regiones dinámicas o fijar el reloj vuelve determinísticas las capturas visuales.',
      wrongReasons: {
        0: 'Subir la tolerancia al 50% dejaría pasar roturas reales de layout en toda la pantalla.',
        2: 'Eliminar visual testing por falta de control de datos dinámicos desperdicia la herramienta; basta aislar o enmascarar el dato cambiante.',
      } as Record<number, string>,
      howToImprove: 'Para visual regression confiable, controla el determinismo: usa `mask` en widgets dinámicos, fuentes fijas y datos seed consistentes.',
    },
  ];

  const [picks, setPicks] = useState<Record<string, number>>({});
  const allOk = decisions.every((d) => picks[d.id] === d.correct);

  function choose(id: string, idx: number) {
    const next = { ...picks, [id]: idx };
    setPicks(next);
    if (decisions.every((d) => next[d.id] === d.correct)) {
      onOutcome?.('excited');
      onComplete();
    } else if (decisions.some((d) => next[d.id] !== undefined && next[d.id] !== d.correct)) {
      onOutcome?.('sad');
    } else {
      onOutcome?.(null);
    }
  }

  return (
    <div className="space-y-4">
      {decisions.map((d) => {
        const picked = picks[d.id];
        return (
          <div
            key={d.id}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 space-y-2.5"
          >
            <p className="text-sm font-bold text-slate-900 dark:text-white">{d.title}</p>
            <div className="space-y-1.5">
              {d.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => choose(d.id, idx)}
                  className={`w-full text-left p-2.5 rounded-lg text-xs border cursor-pointer transition ${
                    picked === idx
                      ? idx === d.correct
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 text-emerald-800 dark:text-emerald-200 font-semibold'
                        : 'bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-800 dark:text-rose-200'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {picked !== undefined && (
              picked === d.correct ? (
                <PracticeFeedback status="success" title="Arquitectura sólida" message={d.correctNote} />
              ) : (
                <PracticeFeedback
                  status="error"
                  title="Antipatrón de automatización"
                  whyWrong={d.wrongReasons[picked]}
                  howToImprove={d.howToImprove}
                />
              )
            )}
          </div>
        );
      })}
      {(allOk || completed) && (
        <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
          ¡Arquitectura de Automatización & Test Data aprobada!
        </p>
      )}
    </div>
  );
}

// =========================================================================
// LAB 16 (Senior 4): Chaos Engineering, AI in QA & Release Readiness
// =========================================================================
export function ReleaseReadinessLab({ completed, onComplete, onOutcome }: LabProps) {
  const cases = [
    {
      id: 'rr1',
      title: '1. Release Candidate v4.2: p95 = 890ms (SLA < 400ms), 1 bug IDOR abierto en /api/users/:id, Flaky Rate = 14%. ¿Cuál es tu veredicto Go/No-Go?',
      options: [
        'GO directo a 100% de usuarios porque las pruebas unitarias pasaron',
        'NO-GO: Bloquear release por la vulnerabilidad de seguridad (IDOR) y degradación grave del SLA p95; corregir y re-validar antes de liberar',
        'Desactivar los monitores de p95 temporalmente durante el fin de semana',
      ],
      correct: 1,
      correctNote: 'Correcto: una vulnerabilidad IDOR expone datos de otros clientes y duplicar el SLA p95 arriesga caída en producción; es un No-Go claro.',
      wrongReasons: {
        0: 'Pasar tests unitarios no mitiga una brecha de seguridad IDOR ni un colapso de latencia p95 en integración real.',
        2: 'Apagar alertas o métricas de SLA para liberar a ciegas solo garantiza incidentes críticos sin visibilidad en producción.',
      } as Record<number, string>,
      howToImprove: 'En Release Governance, los blockers de seguridad (OWASP) y violaciones severas de SLA son criterios objetivos de No-Go.',
    },
    {
      id: 'rr2',
      title: '2. Chaos Engineering: Al simular la caída del caché Redis en Staging, toda la página de inicio devuelve error 500 en lugar de consultar la base de datos o mostrar catálogo degradado.',
      options: [
        'Ignorarlo porque "Redis casi nunca se cae"',
        'Exigir mecanismo de fallback / Circuit Breaker y probar nuevamente la tolerancia a fallos antes de producción',
        'Quitar Redis definitivamente del sistema',
      ],
      correct: 1,
      correctNote: 'Correcto: el objetivo del Chaos Engineering es descubrir puntos únicos de falla y asegurar degradación elegante (graceful degradation).',
      wrongReasons: {
        0: 'Confiar en que "casi nunca falla" ignora el propósito del Chaos Testing: preparar el sistema para fallos inevitables de dependencias.',
        2: 'Eliminar la caché destruiría el rendimiento normal; la solución arquitectónica es añadir fallback seguro cuando la caché no responde.',
      } as Record<number, string>,
      howToImprove: 'Diseña pruebas de resiliencia: pregunta siempre "¿qué ocurre con la experiencia del usuario si esta dependencia externa cae o tarda 5s?".',
    },
    {
      id: 'rr3',
      title: '3. Uso responsable de IA para acelerar QA en una empresa con datos reales de pacientes/clientes:',
      options: [
        'Pegar los payloads reales con nombres, tarjetas y correos de producción en un chat público para que genere tests',
        'Usar datos sintéticos anonimizados para generar ideas de casos borde y siempre revisar manualmente cada aserción que produzca la IA',
        'Dejar que la IA apruebe Pull Requests automáticamente sin revisión humana ni ejecución en CI',
      ],
      correct: 1,
      correctNote: 'Correcto: la IA potencia la generación de escenarios borde y datos sintéticos, manteniendo privacidad (cero PII) y verificación crítica humana.',
      wrongReasons: {
        0: 'Enviar datos reales de clientes (PII/tarjetas) a herramientas externas viola privacidad, cumplimiento legal y seguridad corporativa.',
        2: 'Aprobar PRs sin ejecución real en CI ni criterio humano genera falsa confianza (alucinaciones de cobertura).',
      } as Record<number, string>,
      howToImprove: 'Usa la IA como copiloto para ampliar matriz de casos borde con datos sintéticos, nunca con PII real ni reemplazando la validación determinística.',
    },
  ];

  const [picks, setPicks] = useState<Record<string, number>>({});
  const allOk = cases.every((c) => picks[c.id] === c.correct);

  function choose(id: string, idx: number) {
    const next = { ...picks, [id]: idx };
    setPicks(next);
    if (cases.every((c) => next[c.id] === c.correct)) {
      onOutcome?.('excited');
      onComplete();
    } else if (cases.some((c) => next[c.id] !== undefined && next[c.id] !== c.correct)) {
      onOutcome?.('sad');
    } else {
      onOutcome?.(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 rounded-xl bg-slate-950 text-slate-100 text-xs font-mono">
        <div>
          <span className="text-slate-400 block text-[10px]">Latencia p95</span>
          <span className="text-rose-400 font-bold">890 ms (SLA &lt;400)</span>
        </div>
        <div>
          <span className="text-slate-400 block text-[10px]">Seguridad OWASP</span>
          <span className="text-rose-400 font-bold">1 IDOR Blocker</span>
        </div>
        <div>
          <span className="text-slate-400 block text-[10px]">Flaky Rate</span>
          <span className="text-amber-400 font-bold">14% (Meta &lt;2%)</span>
        </div>
        <div>
          <span className="text-slate-400 block text-[10px]">Chaos Redis</span>
          <span className="text-rose-400 font-bold">HTTP 500 Sin Fallback</span>
        </div>
      </div>

      {cases.map((c) => {
        const picked = picks[c.id];
        return (
          <div
            key={c.id}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 space-y-2.5"
          >
            <p className="text-sm font-bold text-slate-900 dark:text-white">{c.title}</p>
            <div className="space-y-1.5">
              {c.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => choose(c.id, idx)}
                  className={`w-full text-left p-2.5 rounded-lg text-xs border cursor-pointer transition ${
                    picked === idx
                      ? idx === c.correct
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 text-emerald-800 dark:text-emerald-200 font-semibold'
                        : 'bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-800 dark:text-rose-200'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {picked !== undefined && (
              picked === c.correct ? (
                <PracticeFeedback status="success" title="Criterio de Release Governance" message={c.correctNote} />
              ) : (
                <PracticeFeedback
                  status="error"
                  title="Decisión insegura para Producción"
                  whyWrong={c.wrongReasons[picked]}
                  howToImprove={c.howToImprove}
                />
              )
            )}
          </div>
        );
      })}
      {(allOk || completed) && (
        <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
          ¡Gobernanza de Release, Chaos & IA aprobada!
        </p>
      )}
    </div>
  );
}
