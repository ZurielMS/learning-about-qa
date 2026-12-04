import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Bug,
  CheckCircle2,
  Database,
  Globe,
  Play,
  RotateCcw,
  Send,
  ShoppingCart,
  Smartphone,
  Monitor,
  Terminal,
} from 'lucide-react';
import { runSandboxSql } from '../../lib/api';

interface LabProps {
  completed: boolean;
  onComplete: () => void;
}

// =========================================================================
// LAB 1: QA vs QC vs Testing Classifier
// =========================================================================
export function ScenariosClassifierLab({ completed, onComplete }: LabProps) {
  const scenarios = [
    {
      id: 's1',
      text: 'Revisar una Historia de Usuario en refinamiento para detectar criterios de aceptación ambiguos antes de programar.',
      answer: 'QA',
    },
    {
      id: 's2',
      text: 'Ejecutar manualmente 15 casos de prueba de login con contraseñas inválidas en staging.',
      answer: 'Testing',
    },
    {
      id: 's3',
      text: 'Verificar mediante checklist de Release que la build candidata cumple los requisitos antes de pasar a producción.',
      answer: 'QC',
    },
    {
      id: 's4',
      text: 'Establecer una plantilla estándar de Definition of Done para todo el equipo de desarrollo.',
      answer: 'QA',
    },
    {
      id: 's5',
      text: 'Correr la suite automatizada de Playwright contra un Pull Request para encontrar regresiones.',
      answer: 'Testing',
    },
  ] as const;

  const [choices, setChoices] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const score = scenarios.filter((s) => choices[s.id] === s.answer).length;
  const allAnswered = scenarios.every((s) => Boolean(choices[s.id]));

  function verify() {
    setChecked(true);
    if (score === scenarios.length) {
      onComplete();
    }
  }

  return (
    <div className="space-y-4">
      {scenarios.map((sc, idx) => {
        const picked = choices[sc.id];
        const isCorrect = checked && picked === sc.answer;
        const isWrong = checked && picked !== sc.answer;

        return (
          <div
            key={sc.id}
            className={`p-4 rounded-xl border transition ${
              isCorrect
                ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/30'
                : isWrong
                  ? 'border-rose-300 dark:border-rose-700 bg-rose-50/60 dark:bg-rose-950/30'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50'
            }`}
          >
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100 mb-3">
              {idx + 1}. {sc.text}
            </p>
            <div className="flex flex-wrap gap-2">
              {(['QA', 'QC', 'Testing'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setChoices((prev) => ({ ...prev, [sc.id]: opt }));
                    setChecked(false);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    picked === opt
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        );
      })}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          disabled={!allAnswered}
          onClick={verify}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold transition cursor-pointer"
        >
          Validar Clasificación
        </button>
        {checked && (
          <span
            className={`text-sm font-bold ${
              score === scenarios.length
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-amber-600 dark:text-amber-400'
            }`}
          >
            {score}/{scenarios.length} correctas{' '}
            {score === scenarios.length ? '— ¡Laboratorio aprobado!' : '— Revisa las marcadas en rojo.'}
          </span>
        )}
        {completed && !checked && (
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="h-4 w-4" /> Ya aprobaste este laboratorio
          </span>
        )}
      </div>
    </div>
  );
}

// =========================================================================
// LAB 2: Boundary Value Analysis Simulator
// =========================================================================
export function BoundaryLab({ completed, onComplete }: LabProps) {
  const [age, setAge] = useState('18');
  const [amount, setAmount] = useState('500');
  const [logs, setLogs] = useState<Array<{ age: string; amount: string; result: string; ok: boolean }>>([]);
  const [diagnosis, setDiagnosis] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  // Spec: Edad válida [18..65], Monto válido [500..10000].
  // Bug intencional: el código usa (age >= 18 && age < 65), rechazando 65!
  function testForm() {
    const a = Number(age);
    const m = Number(amount);
    let ok = true;
    let result = 'APROBADO: Solicitud válida';

    if (!Number.isInteger(a) || a < 18 || a >= 65) {
      ok = false;
      result = 'RECHAZADO: Edad fuera de rango permitido (18-65)';
    } else if (Number.isNaN(m) || m < 500 || m > 10000) {
      ok = false;
      result = 'RECHAZADO: Monto debe estar entre $500 y $10,000';
    }

    setLogs((prev) => [{ age, amount, result, ok }, ...prev.slice(0, 6)]);
  }

  function submitDiagnosis() {
    if (diagnosis === '65') {
      setMsg('¡Exacto! El developer escribió `age < 65` en lugar de `age <= 65`, rechazando el límite superior válido (65).');
      onComplete();
    } else {
      setMsg('Aún no: prueba en el simulador los límites 17, 18, 64, 65 y 66 en Edad con monto 500.');
    }
  }

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4">
        <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Requisito oficial: La edad permitida es de <strong>18 a 65 años inclusive</strong> y el
          monto de <strong>$500 a $10,000 inclusive</strong>. Hay un bug en uno de los límites:
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Edad del solicitante
            </label>
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Monto ($)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
            />
          </div>
          <button
            type="button"
            onClick={testForm}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="h-4 w-4" /> Probar Input
          </button>
        </div>

        {logs.length > 0 && (
          <div className="space-y-1.5 pt-2">
            {logs.map((l, i) => (
              <div
                key={i}
                className={`text-xs px-3 py-2 rounded-lg font-mono flex flex-wrap justify-between gap-2 ${
                  l.ok
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                }`}
              >
                <span>
                  Edad={l.age}, Monto=${l.amount}
                </span>
                <span>{l.result}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-4 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-950/20 space-y-3">
        <p className="text-sm font-bold text-slate-900 dark:text-white">
          ¿Qué valor límite válido está rechazando incorrectamente el sistema?
        </p>
        <div className="flex flex-wrap gap-2">
          {['17', '18', '500', '65', '10000'].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setDiagnosis(val)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                diagnosis === val
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
              }`}
            >
              Valor: {val}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={submitDiagnosis}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
        >
          Reportar Bug Límite
        </button>
        {msg && <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">{msg}</p>}
        {completed && !msg && (
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            Laboratorio completado.
          </p>
        )}
      </div>
    </div>
  );
}

// =========================================================================
// LAB 3: Bug Hunt Mini-Store
// =========================================================================
export function BugHuntLab({ completed, onComplete }: LabProps) {
  const [qty, setQty] = useState(1);
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [address, setAddress] = useState('');
  const [checkoutMsg, setCheckoutMsg] = useState<string | null>(null);
  const [foundBugs, setFoundBugs] = useState<string[]>([]);

  const unitPrice = 50;
  // Bug 1: Permite qty <= 0 (total negativo!)
  // Bug 2: El cupón QA10 resta $10 fijos en lugar de 10% y permite aplicarse múltiples veces!
  // Bug 3: La dirección acepta puros espacios en blanco!
  const total = qty * unitPrice - discount;

  function applyCoupon() {
    if (coupon.trim().toUpperCase() === 'QA10') {
      setDiscount((d) => d + 10); // Intentional bug: stacks discount & flat $10 instead of 10%
      setCheckoutMsg('Cupón QA10 aplicado (-$10).');
    } else {
      setCheckoutMsg('Cupón inválido. Usa QA10 para probar.');
    }
  }

  function handlePay() {
    if (address.length === 0) {
      setCheckoutMsg('Error: Ingresa dirección.');
      return;
    }
    // Intentional bug: whitespace "   " passes validation, and negative qty passes!
    setCheckoutMsg(`Orden procesada por $${total.toFixed(2)} hacia "${address}"`);
  }

  const bugList = [
    { id: 'b1', label: 'Permite cantidad 0 o negativa generando totales <= $0 (Severidad: Alta/Crítica)' },
    { id: 'b2', label: 'El cupón QA10 puede aplicarse múltiples veces acumulando descuento infinito (Severidad: Alta)' },
    { id: 'b3', label: 'El campo Dirección acepta solo espacios en blanco ("   ") al pagar (Severidad: Media)' },
  ];

  function toggleBug(id: string) {
    setFoundBugs((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      if (next.length === bugList.length) {
        onComplete();
      }
      return next;
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Mini Buggy Store */}
      <div className="lg:col-span-6 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2 font-bold text-sm">
            <ShoppingCart className="h-4 w-4 text-indigo-500" />
            QA Store Checkout (App bajo prueba)
          </div>
          <button
            type="button"
            onClick={() => {
              setQty(1);
              setCoupon('');
              setDiscount(0);
              setAddress('');
              setCheckoutMsg(null);
            }}
            className="text-xs text-slate-500 hover:text-indigo-500 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reiniciar
          </button>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span>Curso QA Manual ($50 c/u)</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setQty((q) => q - 1)}
              className="w-7 h-7 rounded-lg border border-slate-300 dark:border-slate-600 font-bold cursor-pointer"
            >
              -
            </button>
            <span className="w-8 text-center font-mono font-bold">{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => q + 1)}
              className="w-7 h-7 rounded-lg border border-slate-300 dark:border-slate-600 font-bold cursor-pointer"
            >
              +
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={coupon}
            onChange={(e) => setCoupon(e.target.value)}
            placeholder="Cupón (prueba QA10)"
            className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />
          <button
            type="button"
            onClick={applyCoupon}
            className="px-3 py-2 rounded-lg bg-slate-800 dark:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
          >
            Aplicar
          </button>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Dirección de envío</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Av. Reforma 123"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
          <div>
            <p className="text-xs text-slate-500">Total a pagar</p>
            <p className="text-xl font-extrabold text-slate-900 dark:text-white">${total.toFixed(2)}</p>
          </div>
          <button
            type="button"
            onClick={handlePay}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
          >
            Confirmar Pago
          </button>
        </div>

        {checkoutMsg && (
          <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 font-mono">
            {checkoutMsg}
          </div>
        )}
      </div>

      {/* Bug Checklist */}
      <div className="lg:col-span-6 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 space-y-3">
        <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
          <Bug className="h-4 w-4 text-rose-500" />
          Tu Reporte de Bugs ({foundBugs.length}/{bugList.length} confirmados)
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Reproduce cada falla en la tienda de la izquierda (prueba bajar cantidad a -1, dar doble clic en "Aplicar" con `QA10` y enviar espacios en Dirección) y márcalos abajo:
        </p>

        <div className="space-y-2.5">
          {bugList.map((b) => {
            const checked = foundBugs.includes(b.id);
            return (
              <label
                key={b.id}
                className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                  checked
                    ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleBug(b.id)}
                  className="mt-1 accent-emerald-600"
                />
                <span className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                  {b.label}
                </span>
              </label>
            );
          })}
        </div>

        {(foundBugs.length === bugList.length || completed) && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            ¡Excelente ojo de QA! Reportaste todos los defectos de la mini-tienda.
          </div>
        )}
      </div>
    </div>
  );
}

// =========================================================================
// LAB 4: DevTools & Responsive Audit
// =========================================================================
export function UxAuditLab({ completed, onComplete }: LabProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [devTab, setDevTab] = useState<'preview' | 'console' | 'network'>('preview');
  const [selectedFindings, setSelectedFindings] = useState<string[]>([]);

  const findings = [
    { id: 'f1', label: 'Mobile (375px): La tabla de suscripción genera desbordamiento horizontal (overflow)' },
    { id: 'f2', label: 'Console: Error JS `TypeError: Cannot read properties of undefined (reading planName)`' },
    { id: 'f3', label: 'Network: `POST /api/profile/avatar` responde 500 Internal Server Error sin mensaje al usuario' },
  ];

  function toggleFinding(id: string) {
    setSelectedFindings((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      if (next.length === findings.length) onComplete();
      return next;
    });
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-900">
        <div className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {(['preview', 'console', 'network'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setDevTab(t)}
                className={`px-3 py-1 rounded-lg text-xs font-bold uppercase cursor-pointer ${
                  devTab === t
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`px-2.5 py-1 rounded-lg text-xs flex items-center gap-1 cursor-pointer ${
                viewport === 'desktop' ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-500'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" /> Desktop
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`px-2.5 py-1 rounded-lg text-xs flex items-center gap-1 cursor-pointer ${
                viewport === 'mobile' ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-500'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" /> 375px
            </button>
          </div>
        </div>

        <div className="p-4">
          {devTab === 'preview' && (
            <div
              className={`mx-auto border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-4 transition-all ${
                viewport === 'mobile' ? 'max-w-[320px] overflow-x-auto' : 'w-full'
              }`}
            >
              <p className="text-xs font-bold text-slate-500 mb-2">Vista de Perfil de Usuario</p>
              <div className="min-w-[440px] flex items-center justify-between gap-4 p-3 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs">
                <span className="font-semibold">Plan: Enterprise-Annual-2026</span>
                <span>Estado: Activo</span>
                <span className="text-rose-500 font-bold">Renovación: $1,200/año</span>
                <button type="button" className="px-2 py-1 rounded bg-indigo-600 text-white">
                  Cambiar Avatar
                </button>
              </div>
              {viewport === 'mobile' && (
                <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-2 font-semibold">
                  Observa: la fila tiene `min-w-[440px]` y rompe el ancho de 375px causando scroll horizontal.
                </p>
              )}
            </div>
          )}

          {devTab === 'console' && (
            <div className="bg-slate-950 text-rose-400 p-3 rounded-xl font-mono text-xs space-y-1">
              <p>[warn] Deprecated API call on /profile</p>
              <p className="font-bold">
                [error] Uncaught TypeError: Cannot read properties of undefined (reading &apos;planName&apos;) at ProfileCard.tsx:42
              </p>
            </div>
          )}

          {devTab === 'network' && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono">
                <thead>
                  <tr className="text-left text-slate-500 border-b border-slate-200 dark:border-slate-700">
                    <th className="py-1.5">Endpoint</th>
                    <th>Status</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-1.5">GET /api/user/me</td>
                    <td className="text-emerald-500">200 OK</td>
                    <td>42 ms</td>
                  </tr>
                  <tr>
                    <td className="py-1.5">POST /api/profile/avatar</td>
                    <td className="text-rose-500 font-bold">500 Internal Server Error</td>
                    <td>318 ms</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
          Marca los 3 hallazgos inspeccionando las pestañas superiores:
        </p>
        {findings.map((f) => (
          <label
            key={f.id}
            className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 text-xs cursor-pointer"
          >
            <input
              type="checkbox"
              checked={selectedFindings.includes(f.id)}
              onChange={() => toggleFinding(f.id)}
              className="accent-indigo-600"
            />
            <span>{f.label}</span>
          </label>
        ))}
        {(selectedFindings.length === findings.length || completed) && (
          <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            ¡Auditoría DevTools completada!
          </p>
        )}
      </div>
    </div>
  );
}

// =========================================================================
// LAB 5: Real Live HTTP API Testing Playground
// =========================================================================
export function ApiPlaygroundLab({ completed, onComplete }: LabProps) {
  const [method, setMethod] = useState<'GET' | 'POST' | 'PUT' | 'DELETE'>('GET');
  const [endpoint, setEndpoint] = useState('/api/sandbox/products');
  const [authHeader, setAuthHeader] = useState('');
  const [body, setBody] = useState('{\n  "productId": 1,\n  "quantity": 2,\n  "coupon": "QA10"\n}');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<{ status: number; timeMs: number; json: unknown } | null>(null);
  const [missions, setMissions] = useState<string[]>([]);

  const missionList = [
    { id: 'm1', label: 'GET /api/sandbox/products -> Status 200' },
    { id: 'm2', label: 'POST /api/sandbox/orders (válido) -> Status 201' },
    { id: 'm3', label: 'POST /api/sandbox/orders (inválido, ej. quantity: 0) -> Status 400' },
    { id: 'm4', label: 'GET /api/sandbox/auth-check con "Bearer qa-secret-token" -> Status 200' },
  ];

  async function sendRequest() {
    setLoading(true);
    const start = performance.now();
    try {
      const headers: Record<string, string> = {};
      if (authHeader.trim()) headers['Authorization'] = authHeader.trim();
      if (method === 'POST' || method === 'PUT') headers['Content-Type'] = 'application/json';

      const res = await fetch(endpoint, {
        method,
        headers,
        body: method === 'POST' || method === 'PUT' ? body : undefined,
      });
      const timeMs = Math.round(performance.now() - start);
      const json = await res.json().catch(() => ({}));
      setResponse({ status: res.status, timeMs, json });

      setMissions((prev) => {
        const next = new Set(prev);
        if (method === 'GET' && endpoint.startsWith('/api/sandbox/products') && res.status === 200) next.add('m1');
        if (method === 'POST' && endpoint === '/api/sandbox/orders' && res.status === 201) next.add('m2');
        if (method === 'POST' && endpoint === '/api/sandbox/orders' && res.status === 400) next.add('m3');
        if (method === 'GET' && endpoint === '/api/sandbox/auth-check' && res.status === 200) next.add('m4');
        const arr = Array.from(next);
        if (arr.length === missionList.length) onComplete();
        return arr;
      });
    } catch (err) {
      setResponse({
        status: 0,
        timeMs: 0,
        json: { error: err instanceof Error ? err.message : 'Error de red' },
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Quick Presets */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setMethod('GET');
            setEndpoint('/api/sandbox/products');
          }}
          className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-950 text-xs font-semibold cursor-pointer"
        >
          Preset: GET Productos
        </button>
        <button
          type="button"
          onClick={() => {
            setMethod('POST');
            setEndpoint('/api/sandbox/orders');
            setBody('{\n  "productId": 1,\n  "quantity": 2,\n  "coupon": "QA10"\n}');
          }}
          className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-950 text-xs font-semibold cursor-pointer"
        >
          Preset: POST Orden Válida
        </button>
        <button
          type="button"
          onClick={() => {
            setMethod('POST');
            setEndpoint('/api/sandbox/orders');
            setBody('{\n  "productId": 1,\n  "quantity": 0\n}');
          }}
          className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-950 text-xs font-semibold cursor-pointer"
        >
          Preset: POST Negativo (400)
        </button>
        <button
          type="button"
          onClick={() => {
            setMethod('GET');
            setEndpoint('/api/sandbox/auth-check');
            setAuthHeader('Bearer qa-secret-token');
          }}
          className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-950 text-xs font-semibold cursor-pointer"
        >
          Preset: Auth Check
        </button>
      </div>

      {/* Request Bar */}
      <div className="flex flex-col sm:flex-row gap-2">
        <select
          value={method}
          onChange={(e) => setMethod(e.target.value as 'GET' | 'POST' | 'PUT' | 'DELETE')}
          className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
        >
          <option>GET</option>
          <option>POST</option>
          <option>PUT</option>
          <option>DELETE</option>
        </select>
        <input
          type="text"
          value={endpoint}
          onChange={(e) => setEndpoint(e.target.value)}
          className="flex-1 px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
        />
        <button
          type="button"
          disabled={loading}
          onClick={sendRequest}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Send className="h-3.5 w-3.5" />
          {loading ? 'Enviando...' : 'Enviar'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
            Header Authorization (opcional)
          </label>
          <input
            type="text"
            value={authHeader}
            onChange={(e) => setAuthHeader(e.target.value)}
            placeholder="Bearer qa-secret-token"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono mb-3"
          />
          {(method === 'POST' || method === 'PUT') && (
            <>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                JSON Body
              </label>
              <textarea
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-950 text-emerald-300 text-xs font-mono"
              />
            </>
          )}
        </div>

        <div className="rounded-xl bg-slate-950 text-slate-100 p-3 flex flex-col min-h-[170px]">
          <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800 mb-2">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Globe className="h-3.5 w-3.5" /> Respuesta HTTP Real
            </span>
            {response && (
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded font-bold ${
                    response.status >= 200 && response.status < 300
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  Status {response.status}
                </span>
                <span className="text-slate-400">{response.timeMs} ms</span>
              </div>
            )}
          </div>
          <pre className="text-xs font-mono text-sky-300 overflow-x-auto flex-1">
            {response ? JSON.stringify(response.json, null, 2) : '// Pulsa "Enviar" para ejecutar la petición contra Express.'}
          </pre>
        </div>
      </div>

      {/* Missions Tracker */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {missionList.map((m) => {
          const done = missions.includes(m.id) || completed;
          return (
            <div
              key={m.id}
              className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-2 ${
                done
                  ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 font-semibold'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              <CheckCircle2 className={`h-4 w-4 shrink-0 ${done ? 'text-emerald-500' : 'text-slate-300'}`} />
              <span>{m.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// =========================================================================
// LAB 6: Live SQLite QA Console
// =========================================================================
export function SqlQaLab({ completed, onComplete }: LabProps) {
  const [query, setQuery] = useState(
    'SELECT email, COUNT(*) AS total FROM users GROUP BY email HAVING COUNT(*) > 1;'
  );
  const [result, setResult] = useState<{ columns: string[]; rows: Record<string, unknown>[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [solvedQueries, setSolvedQueries] = useState<string[]>([]);
  const runningRef = useRef(false);

  async function executeQuery(sqlToRun?: string) {
    if (runningRef.current) return;
    const sql = sqlToRun ?? query;
    if (sqlToRun) setQuery(sqlToRun);
    runningRef.current = true;
    setError(null);
    try {
      const data = await runSandboxSql(sql);
      setResult(data);

      const lower = sql.toLowerCase();
      setSolvedQueries((prev) => {
        const next = new Set(prev);
        if (lower.includes('having') && lower.includes('email') && data.rows.length > 0) next.add('dup');
        if (lower.includes('left join') && lower.includes('is null') && data.rows.length > 0) next.add('orphan');
        if (lower.includes('payments') && lower.includes('orders') && data.rows.length > 0) next.add('mismatch');
        const arr = Array.from(next);
        if (arr.length >= 2) onComplete();
        return arr;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error SQL');
    } finally {
      runningRef.current = false;
    }
  }

  return (
    <div className="space-y-4">
      <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-xs flex flex-wrap gap-3 items-center justify-between">
        <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
          <Database className="h-4 w-4 text-indigo-500" />
          Tablas: <code>users(id, name, email, plan, active)</code> | <code>orders(id, user_id, total, status)</code> | <code>payments(id, order_id, amount, approved)</code>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() =>
            executeQuery('SELECT email, COUNT(*) AS duplicados FROM users GROUP BY email HAVING COUNT(*) > 1;')
          }
          className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-950 text-xs font-semibold cursor-pointer"
        >
          1. Buscar correos duplicados
        </button>
        <button
          type="button"
          onClick={() =>
            executeQuery(
              'SELECT o.id AS orden_huerfana, o.user_id, o.total FROM orders o LEFT JOIN users u ON o.user_id = u.id WHERE u.id IS NULL;'
            )
          }
          className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-950 text-xs font-semibold cursor-pointer"
        >
          2. Buscar órdenes huérfanas
        </button>
        <button
          type="button"
          onClick={() =>
            executeQuery(
              'SELECT o.id AS order_id, o.total AS orden_total, p.amount AS pago_real FROM orders o JOIN payments p ON o.id = p.order_id WHERE o.total <> p.amount;'
            )
          }
          className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-950 text-xs font-semibold cursor-pointer"
        >
          3. Auditar pagos descuadrados
        </button>
      </div>

      <textarea
        rows={3}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-950 text-emerald-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => executeQuery()}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Terminal className="h-3.5 w-3.5" /> Ejecutar SQL
        </button>
        <span className="text-xs text-slate-500">
          Auditorías completadas: {completed ? '3/3' : `${solvedQueries.length}/2 requeridas`}
        </span>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {result && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
              <tr>
                {result.columns.map((col) => (
                  <th key={col} className="px-3 py-2 font-mono font-bold">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {result.rows.map((row, idx) => (
                <tr key={idx} className="bg-white dark:bg-slate-900">
                  {result.columns.map((col) => (
                    <td key={col} className="px-3 py-2 font-mono">
                      {String(row[col])}
                    </td>
                  ))}
                </tr>
              ))}
              {result.rows.length === 0 && (
                <tr>
                  <td colSpan={Math.max(1, result.columns.length)} className="px-3 py-3 text-slate-500">
                    La consulta devolvió 0 filas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
