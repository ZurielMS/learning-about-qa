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

interface LabProps {
  completed: boolean;
  onComplete: () => void;
}

// =========================================================================
// LAB 7: Live DOM Selector & Locator Stability Tester
// =========================================================================
export function LocatorLab({ completed, onComplete }: LabProps) {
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
    if (solved.length >= 3 && !completed) {
      onComplete();
    }
  }, [solved, completed, onComplete]);

  const stabilityMsg =
    selector.includes('nth-child') || selector.includes('bg-')
      ? 'Frágil: depende de estilos CSS o posición en el DOM.'
      : selector.includes('data-testid') || selector.includes('#') || selector.includes('aria-label')
        ? 'Excelente: selector estable e independiente del diseño.'
        : 'Aceptable, pero prefiere data-testid, id o atributos de accesibilidad.';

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
export function PlaywrightBuilderLab({ completed, onComplete }: LabProps) {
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
    },
  ];

  const [selected, setSelected] = useState<Record<string, number>>({});
  const allCorrect = steps.every((s) => selected[s.id] === s.correct);

  function choose(stepId: string, idx: number) {
    const next = { ...selected, [stepId]: idx };
    setSelected(next);
    if (steps.every((s) => next[s.id] === s.correct)) {
      onComplete();
    }
  }

  return (
    <div className="space-y-4">
      {steps.map((st, idx) => (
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
              const isPicked = selected[st.id] === i;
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
        </div>
      ))}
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
export function CicdDebuggerLab({ completed, onComplete }: LabProps) {
  const issues = [
    {
      id: 'ci1',
      broken: '- run: npm install',
      question: 'En CI/CD queremos instalación reproducible estricta según package-lock.json:',
      fix: 'npm ci',
      options: ['npm update', 'npm ci', 'npm init -y'],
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
    },
    {
      id: 'ci3',
      broken: '- uses: actions/upload-artifact@v4 (Sin condición `if:`)',
      question: 'Si un test E2E falla, GitHub Actions omite el upload a menos que agregues:',
      fix: 'if: always()',
      options: ['if: success()', 'if: always()', 'continue-on-error: true'],
    },
  ];

  const [fixes, setFixes] = useState<Record<string, string>>({});
  const allFixed = issues.every((i) => fixes[i.id] === i.fix);

  function pickFix(id: string, val: string) {
    const next = { ...fixes, [id]: val };
    setFixes(next);
    if (issues.every((i) => next[i.id] === i.fix)) {
      onComplete();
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
        {issues.map((issue) => (
          <div
            key={issue.id}
            className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 space-y-2"
          >
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{issue.question}</p>
            <div className="flex flex-wrap gap-2">
              {issue.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => pickFix(issue.id, opt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono border cursor-pointer ${
                    fixes[issue.id] === opt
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
          </div>
        ))}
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
export function PerfSimulatorLab({ completed, onComplete }: LabProps) {
  const [vus, setVus] = useState(150);
  const [dbPool, setDbPool] = useState(50);
  const [diagnosis, setDiagnosis] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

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
      setFeedback('¡Correcto! Al aumentar `dbPool` o limitar concurrencia, el p95 baja por debajo del SLA de 400ms.');
      onComplete();
    } else {
      setFeedback('Pista: Sube los VUs a 600 con Pool=50 y luego sube el Pool a 100 para ver qué métrica desbloquea el cuello de botella.');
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
        {feedback && <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">{feedback}</p>}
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
export function SecurityAuditLab({ completed, onComplete }: LabProps) {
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
    },
  ];

  const [picks, setPicks] = useState<Record<string, number>>({});
  const allOk = cases.every((c) => picks[c.id] === c.correct);

  function selectFix(id: string, idx: number) {
    const next = { ...picks, [id]: idx };
    setPicks(next);
    if (cases.every((c) => next[c.id] === c.correct)) {
      onComplete();
    }
  }

  return (
    <div className="space-y-4">
      {cases.map((c) => (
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
                  picks[c.id] === idx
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
        </div>
      ))}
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
export function SeniorDecisionLab({ completed, onComplete }: LabProps) {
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
    },
  ];

  const [picks, setPicks] = useState<Record<string, number>>({});
  const allOk = cases.every((c) => picks[c.id] === c.correct);

  function choose(id: string, idx: number) {
    const next = { ...picks, [id]: idx };
    setPicks(next);
    if (cases.every((c) => next[c.id] === c.correct)) {
      onComplete();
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
            {picked === c.correct && (
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">{c.why}</p>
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
