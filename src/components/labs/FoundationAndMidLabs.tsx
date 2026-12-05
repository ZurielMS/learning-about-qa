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
import { PracticeFeedback } from '../PracticeFeedback';

interface LabProps {
  completed: boolean;
  onComplete: () => void;
  onOutcome?: (outcome: 'sad' | 'excited' | null) => void;
}

// =========================================================================
// LAB 1: QA vs QC vs Testing Classifier
// =========================================================================
export function ScenariosClassifierLab({ completed, onComplete, onOutcome }: LabProps) {
  const scenarios = [
    {
      id: 's1',
      text: 'Revisar una Historia de Usuario en refinamiento para detectar criterios de aceptación ambiguos antes de programar.',
      answer: 'QA',
      correctNote: 'Correcto: ocurre antes de escribir código y busca prevenir defectos desde los requisitos (Shift-Left).',
      whyWrong: {
        QC: 'QC inspecciona un producto o entregable ya construido; en el refinamiento todavía no hay software desarrollado.',
        Testing: 'Testing implica ejecutar pruebas sobre una funcionalidad o sistema; aquí estás previniendo ambigüedades antes de programar.',
      },
      howToImprove: 'Pregúntate en qué momento ocurre: si previene fallos en requisitos o procesos antes del desarrollo, es QA.',
    },
    {
      id: 's2',
      text: 'Ejecutar manualmente 15 casos de prueba de login con contraseñas inválidas en staging.',
      answer: 'Testing',
      correctNote: 'Correcto: es ejecución técnica directa de casos de prueba sobre el sistema para descubrir fallos.',
      whyWrong: {
        QA: 'QA define estándares y prevención en el proceso; ejecutar casos concretos contra una app en staging ya es Testing.',
        QC: 'QC es la verificación global de cumplimiento de calidad de una entrega/release; ejecutar casos puntuales de login es Testing.',
      },
      howToImprove: 'Distingue entre diseñar procesos preventivos (QA), auditar un entregable completo (QC) y ejecutar pruebas específicas sobre el software (Testing).',
    },
    {
      id: 's3',
      text: 'Verificar mediante checklist de Release que la build candidata cumple los requisitos antes de pasar a producción.',
      answer: 'QC',
      correctNote: 'Correcto: es control del producto final contra los requisitos establecidos antes de liberar.',
      whyWrong: {
        QA: 'QA mejora el proceso de desarrollo a lo largo del ciclo; evaluar si la build final cumple criterios de salida es QC.',
        Testing: 'Aunque el testing alimenta el resultado, revisar un checklist integral de la build candidata para aprobar la salida es Quality Control (QC).',
      },
      howToImprove: 'Asocia QC con la inspección y validación del producto terminado contra requisitos antes del release.',
    },
    {
      id: 's4',
      text: 'Establecer una plantilla estándar de Definition of Done para todo el equipo de desarrollo.',
      answer: 'QA',
      correctNote: 'Correcto: estandarizar el Definition of Done previene olvidos y eleva la calidad del proceso completo.',
      whyWrong: {
        QC: 'Un Definition of Done es una regla de proceso para prevenir trabajo incompleto, no la revisión de una build específica.',
        Testing: 'Crear estándares o plantillas de equipo no ejecuta pruebas contra la aplicación; es aseguramiento de calidad (QA).',
      },
      howToImprove: 'Recuerda: todo lo que estandariza procesos, plantillas y buenas prácticas del equipo es QA.',
    },
    {
      id: 's5',
      text: 'Correr la suite automatizada de Playwright contra un Pull Request para encontrar regresiones.',
      answer: 'Testing',
      correctNote: 'Correcto: ejecutar pruebas (manuales o automatizadas) contra código para hallar defectos es Testing.',
      whyWrong: {
        QA: 'Correr la suite busca detectar defectos concretos en el PR mediante ejecución técnica; eso es Testing.',
        QC: 'La ejecución de scripts de prueba sobre un cambio puntual es Testing, no la auditoría final de release (QC).',
      },
      howToImprove: 'Tanto las pruebas manuales como las automatizadas forman parte de Testing porque ejecutan verificaciones sobre el código.',
    },
  ] as const;

  const [choices, setChoices] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const score = scenarios.filter((s) => choices[s.id] === s.answer).length;
  const allAnswered = scenarios.every((s) => Boolean(choices[s.id]));

  function verify() {
    setChecked(true);
    if (score === scenarios.length) {
      onOutcome?.('excited');
      onComplete();
    } else {
      onOutcome?.('sad');
    }
  }

  return (
    <div className="space-y-4">
      {scenarios.map((sc, idx) => {
        const picked = choices[sc.id];
        const isCorrect = checked && picked === sc.answer;
        const isWrong = checked && picked !== sc.answer;
        const wrongReason =
          picked && picked !== sc.answer
            ? sc.whyWrong[picked as keyof typeof sc.whyWrong]
            : undefined;

        return (
          <div
            key={sc.id}
            className={`p-4 rounded-xl border transition space-y-3 ${
              isCorrect
                ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/30'
                : isWrong
                  ? 'border-rose-300 dark:border-rose-700 bg-rose-50/60 dark:bg-rose-950/30'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50'
            }`}
          >
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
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

            {isCorrect && (
              <PracticeFeedback status="success" title={`Correcto (${sc.answer})`} message={sc.correctNote} />
            )}

            {isWrong && (
              <PracticeFeedback
                status="error"
                title={`Elegiste "${picked}" y no es correcto`}
                whyWrong={wrongReason ?? `Esta actividad no corresponde a ${picked}.`}
                howToImprove={sc.howToImprove}
              />
            )}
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
export function BoundaryLab({ completed, onComplete, onOutcome }: LabProps) {
  const [age, setAge] = useState('18');
  const [amount, setAmount] = useState('500');
  const [logs, setLogs] = useState<Array<{ age: string; amount: string; result: string; ok: boolean }>>([]);
  const [diagnosis, setDiagnosis] = useState('');
  const [diagFeedback, setDiagFeedback] = useState<{
    status: 'success' | 'error';
    title: string;
    whyWrong?: string;
    howToImprove?: string;
    message?: string;
  } | null>(null);

  const wrongDiagnosisMap: Record<string, { whyWrong: string; howToImprove: string }> = {
    '17': {
      whyWrong:
        '17 años está FUERA del rango permitido (18 a 65), por lo que el sistema DEBE rechazarlo. Que el sistema lo rechace es el comportamiento esperado, no un defecto.',
      howToImprove:
        'Separa siempre los límites inválidos (17, 66, 499, 10001) que deben fallar de los límites válidos (18, 65, 500, 10000) que deben aprobarse.',
    },
    '18': {
      whyWrong:
        'Si pruebas Edad=18 con Monto=500 en el simulador, verás que el sistema SÍ lo aprueba (`age >= 18`). El límite inferior está bien implementado.',
      howToImprove:
        'No asumas un bug sin ejecutar el caso en el simulador: prueba todos los bordes (18, 65, 500, 10000) antes de concluir.',
    },
    '500': {
      whyWrong:
        'Con Edad válida (ej. 30) y Monto=500, el sistema aprueba la solicitud correctamente (`m >= 500`). El error no está en el límite inferior del monto.',
      howToImprove:
        'Al aplicar BVA con múltiples campos, mantén un campo en un valor válido seguro (ej. Edad=30) mientras pruebas los límites del otro, y viceversa.',
    },
    '10000': {
      whyWrong:
        'Con Edad válida (ej. 30) y Monto=10000, el sistema SÍ aprueba la solicitud (`m <= 10000`). El bug está en uno de los límites de Edad.',
      howToImprove:
        'Prueba sistemáticamente el límite inferior y superior de CADA campo en el simulador (17, 18, 64, 65, 66 en Edad) hasta ver un resultado contrario al requisito.',
    },
  };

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
    if (!diagnosis) {
      setDiagFeedback({
        status: 'error',
        title: 'Selecciona un valor antes de reportar',
        whyWrong: 'No elegiste ningún valor límite para diagnosticar.',
        howToImprove:
          'Prueba en el simulador los valores 18, 65, 500 y 10000 para identificar cuál valor válido es rechazado por error.',
      });
      onOutcome?.('sad');
      return;
    }

    if (diagnosis === '65') {
      setDiagFeedback({
        status: 'success',
        title: '¡Bug de límite detectado con éxito!',
        message:
          'El developer escribió `age < 65` en lugar de `age <= 65`, rechazando el límite superior válido (65 años).',
      });
      onOutcome?.('excited');
      onComplete();
    } else {
      const detail = wrongDiagnosisMap[diagnosis];
      setDiagFeedback({
        status: 'error',
        title: `El valor ${diagnosis} no es el bug límite`,
        whyWrong: detail?.whyWrong ?? 'Ese valor se comporta según la especificación.',
        howToImprove:
          detail?.howToImprove ??
          'Prueba en el simulador los límites 17, 18, 64, 65 y 66 en Edad con Monto=500.',
      });
      onOutcome?.('sad');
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
              onClick={() => {
                setDiagnosis(val);
                setDiagFeedback(null);
              }}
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
        {diagFeedback && (
          <PracticeFeedback
            status={diagFeedback.status}
            title={diagFeedback.title}
            whyWrong={diagFeedback.whyWrong}
            howToImprove={diagFeedback.howToImprove}
            message={diagFeedback.message}
          />
        )}
        {completed && !diagFeedback && (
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
export function BugHuntLab({ completed, onComplete, onOutcome }: LabProps) {
  const [qty, setQty] = useState(1);
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [address, setAddress] = useState('');
  const [checkoutMsg, setCheckoutMsg] = useState<string | null>(null);
  const [foundBugs, setFoundBugs] = useState<string[]>([]);
  const [validated, setValidated] = useState(false);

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
    {
      id: 'b1',
      isRealBug: true,
      label: 'Permite cantidad 0 o negativa generando totales <= $0 (Severidad: Alta/Crítica)',
      missingHint: 'Prueba presionar el botón "-" hasta bajar la cantidad a 0 o -1 y observa el Total a pagar.',
    },
    {
      id: 'b2',
      isRealBug: true,
      label: 'El cupón QA10 puede aplicarse múltiples veces acumulando descuento infinito (Severidad: Alta)',
      missingHint: 'Escribe "QA10" y presiona "Aplicar" varias veces seguidas para comprobar cómo acumula -$10 infinitamente.',
    },
    {
      id: 'b4',
      isRealBug: false,
      label: 'El precio unitario de $50 se muestra con dos decimales ($50.00) en el total',
      falsePositiveWhy:
        'Mostrar moneda con dos decimales ($50.00) es un formato financiero estándar y esperado, no un defecto.',
      falsePositiveImprove:
        'Distingue entre formato visual esperado y errores funcionales reales para no generar tickets inválidos (falsos positivos).',
    },
    {
      id: 'b3',
      isRealBug: true,
      label: 'El campo Dirección acepta solo espacios en blanco ("   ") al pagar (Severidad: Media)',
      missingHint: 'Escribe solo espacios ("   ") en Dirección y presiona "Confirmar Pago".',
    },
    {
      id: 'b5',
      isRealBug: false,
      label: 'Al escribir un cupón inexistente como "DESC50", el sistema muestra "Cupón inválido"',
      falsePositiveWhy:
        'Rechazar cupones inexistentes con un mensaje claro de error es exactamente la validación negativa esperada.',
      falsePositiveImprove:
        'Verifica siempre las reglas de negocio: cuando el sistema rechaza una entrada inválida correctamente, la prueba pasó.',
    },
  ];

  const realBugIds = bugList.filter((b) => b.isRealBug).map((b) => b.id);
  const pickedFalsePositives = bugList.filter((b) => !b.isRealBug && foundBugs.includes(b.id));
  const missedRealBugs = bugList.filter((b) => b.isRealBug && !foundBugs.includes(b.id));
  const isAllValid = pickedFalsePositives.length === 0 && missedRealBugs.length === 0;

  function toggleBug(id: string) {
    setValidated(false);
    onOutcome?.(null);
    setFoundBugs((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function validateReport() {
    setValidated(true);
    if (isAllValid) {
      onOutcome?.('excited');
      onComplete();
    } else {
      onOutcome?.('sad');
    }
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
          Tu Reporte de Bugs ({foundBugs.filter((id) => realBugIds.includes(id)).length}/{realBugIds.length} reales)
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Reproduce los fallos reales en la tienda (prueba cantidad &lt;= 0, aplicar varias veces `QA10` y enviar espacios en Dirección). Cuidado con los falsos positivos: marca SOLO los bugs reales y valida tu reporte:
        </p>

        <div className="space-y-2.5">
          {bugList.map((b) => {
            const isChecked = foundBugs.includes(b.id);
            const showFalsePositive = validated && isChecked && !b.isRealBug;
            const showGoodPick = validated && isChecked && b.isRealBug;

            return (
              <div key={b.id} className="space-y-1.5">
                <label
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                    showFalsePositive
                      ? 'border-rose-300 dark:border-rose-700 bg-rose-50/70 dark:bg-rose-950/30'
                      : showGoodPick
                        ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30'
                        : isChecked
                          ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/20'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleBug(b.id)}
                    className="mt-1 accent-indigo-600"
                  />
                  <span className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                    {b.label}
                  </span>
                </label>
                {showFalsePositive && (
                  <PracticeFeedback
                    status="error"
                    title="Falso positivo reportado"
                    whyWrong={b.falsePositiveWhy}
                    howToImprove={b.falsePositiveImprove}
                  />
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={validateReport}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
        >
          Validar Reporte de Bugs
        </button>

        {validated && !isAllValid && missedRealBugs.length > 0 && (
          <PracticeFeedback
            status="error"
            title={`Te faltan ${missedRealBugs.length} bug(s) real(es) por detectar`}
            whyWrong="Dejaste sin reportar defectos críticos que están presentes en la mini-tienda."
            howToImprove={missedRealBugs.map((m) => m.missingHint).join(' ')}
          />
        )}

        {((validated && isAllValid) || (completed && !validated)) && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            ¡Excelente ojo de QA! Reportaste todos los defectos reales sin falsos positivos.
          </div>
        )}
      </div>
    </div>
  );
}

// =========================================================================
// LAB 4: DevTools & Responsive Audit
// =========================================================================
export function UxAuditLab({ completed, onComplete, onOutcome }: LabProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [devTab, setDevTab] = useState<'preview' | 'console' | 'network'>('preview');
  const [selectedFindings, setSelectedFindings] = useState<string[]>([]);
  const [validated, setValidated] = useState(false);

  const findings = [
    {
      id: 'f1',
      isReal: true,
      label: 'Mobile (375px): La tabla de suscripción genera desbordamiento horizontal (overflow)',
      missingHint: 'Cambia el viewport a "375px" en la pestaña Preview para detectar el overflow horizontal.',
    },
    {
      id: 'f4',
      isReal: false,
      label: 'Network: GET /api/user/me responde 200 OK en 42 ms (error grave de rendimiento)',
      falsePositiveWhy:
        'Un HTTP 200 OK en 42 ms es una respuesta exitosa y rápida; no representa ningún fallo.',
      falsePositiveImprove:
        'En Network, concéntrate en códigos de error (4xx/5xx), peticiones bloqueadas por CORS o tiempos elevados (> 1-2s).',
    },
    {
      id: 'f2',
      isReal: true,
      label: 'Console: Error JS `TypeError: Cannot read properties of undefined (reading planName)`',
      missingHint: 'Abre la pestaña CONSOLE para ver el `[error] Uncaught TypeError` en red rojo.',
    },
    {
      id: 'f5',
      isReal: false,
      label: 'Console: El mensaje [warn] bloquea la ejecución e impide cargar el perfil',
      falsePositiveWhy:
        'Un `[warn]` es solo una advertencia informativa de deprecación y no detiene la ejecución de JavaScript, a diferencia de un `Uncaught TypeError`.',
      falsePositiveImprove:
        'Prioriza errores `[error]` no capturados que rompen el flujo sobre avisos `[warn]` informativos al reportar bugs críticos.',
    },
    {
      id: 'f3',
      isReal: true,
      label: 'Network: `POST /api/profile/avatar` responde 500 Internal Server Error sin mensaje al usuario',
      missingHint: 'Revisa la pestaña NETWORK para detectar el endpoint con status `500 Internal Server Error`.',
    },
  ];

  const pickedFalse = findings.filter((f) => !f.isReal && selectedFindings.includes(f.id));
  const missedReal = findings.filter((f) => f.isReal && !selectedFindings.includes(f.id));
  const isAllValid = pickedFalse.length === 0 && missedReal.length === 0;

  function toggleFinding(id: string) {
    setValidated(false);
    onOutcome?.(null);
    setSelectedFindings((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function validateAudit() {
    setValidated(true);
    if (isAllValid) {
      onOutcome?.('excited');
      onComplete();
    } else {
      onOutcome?.('sad');
    }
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

      <div className="space-y-2.5">
        <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
          Marca ÚNICAMENTE los 3 hallazgos reales inspeccionando las pestañas superiores (evita los falsos positivos):
        </p>
        {findings.map((f) => {
          const isChecked = selectedFindings.includes(f.id);
          const showFalse = validated && isChecked && !f.isReal;
          const showGood = validated && isChecked && f.isReal;

          return (
            <div key={f.id} className="space-y-1.5">
              <label
                className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer ${
                  showFalse
                    ? 'border-rose-300 dark:border-rose-700 bg-rose-50/70 dark:bg-rose-950/30'
                    : showGood
                      ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleFinding(f.id)}
                  className="accent-indigo-600"
                />
                <span>{f.label}</span>
              </label>
              {showFalse && (
                <PracticeFeedback
                  status="error"
                  title="Falso positivo en DevTools"
                  whyWrong={f.falsePositiveWhy}
                  howToImprove={f.falsePositiveImprove}
                />
              )}
            </div>
          );
        })}

        <button
          type="button"
          onClick={validateAudit}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
        >
          Validar Auditoría DevTools
        </button>

        {validated && !isAllValid && missedReal.length > 0 && (
          <PracticeFeedback
            status="error"
            title={`Te faltan ${missedReal.length} hallazgo(s) real(es)`}
            whyWrong="No seleccionaste todos los fallos reales presentes en las herramientas de desarrollo."
            howToImprove={missedReal.map((m) => m.missingHint).join(' ')}
          />
        )}

        {((validated && isAllValid) || (completed && !validated)) && (
          <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            ¡Auditoría DevTools completada sin falsos positivos!
          </p>
        )}
      </div>
    </div>
  );
}

// =========================================================================
// LAB 5: Real Live HTTP API Testing Playground
// =========================================================================
export function ApiPlaygroundLab({ completed, onComplete, onOutcome }: LabProps) {
  const [method, setMethod] = useState<'GET' | 'POST' | 'PUT' | 'DELETE'>('GET');
  const [endpoint, setEndpoint] = useState('/api/sandbox/products');
  const [authHeader, setAuthHeader] = useState('');
  const [body, setBody] = useState('{\n  "productId": 1,\n  "quantity": 2,\n  "coupon": "QA10"\n}');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<{ status: number; timeMs: number; json: unknown } | null>(null);
  const [missions, setMissions] = useState<string[]>([]);
  const [apiFeedback, setApiFeedback] = useState<{
    status: 'error' | 'success' | 'info';
    title: string;
    whyWrong?: string;
    howToImprove?: string;
    message?: string;
  } | null>(null);

  const missionList = [
    { id: 'm1', label: 'GET /api/sandbox/products -> Status 200' },
    { id: 'm2', label: 'POST /api/sandbox/orders (válido) -> Status 201' },
    { id: 'm3', label: 'POST /api/sandbox/orders (inválido, ej. quantity: 0) -> Status 400' },
    { id: 'm4', label: 'GET /api/sandbox/auth-check con "Bearer qa-secret-token" -> Status 200' },
  ];

  function evaluateApiAttempt(
    reqMethod: string,
    reqEndpoint: string,
    resStatus: number,
    reqBody: string
  ) {
    if (reqMethod === 'GET' && reqEndpoint.startsWith('/api/sandbox/products') && resStatus === 200) {
      setApiFeedback({
        status: 'success',
        title: 'Misión 1 completada (200 OK)',
        message: 'Consultaste el catálogo de productos correctamente y verificaste el contrato JSON.',
      });
      return;
    }
    if (reqMethod === 'POST' && reqEndpoint === '/api/sandbox/orders' && resStatus === 201) {
      setApiFeedback({
        status: 'success',
        title: 'Misión 2 completada (201 Created)',
        message: 'Creaste una orden válida con cálculo de subtotal, descuento y estado inicial.',
      });
      return;
    }
    if (reqMethod === 'POST' && reqEndpoint === '/api/sandbox/orders' && resStatus === 400) {
      setApiFeedback({
        status: 'success',
        title: 'Misión 3 completada (400 Bad Request esperado)',
        message: 'Validaste correctamente que el backend rechaza cantidades inválidas con HTTP 400.',
      });
      return;
    }
    if (reqMethod === 'GET' && reqEndpoint === '/api/sandbox/auth-check' && resStatus === 200) {
      setApiFeedback({
        status: 'success',
        title: 'Misión 4 completada (200 Authorized)',
        message: 'Autenticación Bearer verificada correctamente.',
      });
      return;
    }

    if (reqEndpoint === '/api/sandbox/auth-check' && resStatus === 401) {
      setApiFeedback({
        status: 'error',
        title: 'Autenticación fallida (401 Unauthorized)',
        whyWrong:
          'El header `Authorization` está vacío o no coincide con el token esperado (`Bearer qa-secret-token`).',
        howToImprove:
          'En APIs con Bearer Token, incluye exactamente el prefijo `Bearer ` seguido del token válido en el campo Header Authorization.',
      });
      onOutcome?.('sad');
      return;
    }

    if (reqMethod === 'POST' && reqEndpoint === '/api/sandbox/orders' && resStatus === 422) {
      setApiFeedback({
        status: 'error',
        title: 'Cupón inválido en el payload (422 Unprocessable Entity)',
        whyWrong:
          'Enviaste un código de cupón no reconocido en el JSON Body y el backend lo rechazó con 422.',
        howToImprove:
          'Usa el cupón válido `"QA10"` o elimina el campo `coupon` para completar la Misión 2 (201), o envía `quantity: 0` sin cupón inválido para la Misión 3 (400).',
      });
      onOutcome?.('sad');
      return;
    }

    if (reqMethod === 'POST' && reqEndpoint === '/api/sandbox/orders' && resStatus === 409) {
      setApiFeedback({
        status: 'error',
        title: 'Conflicto de stock (409 Conflict)',
        whyWrong:
          'El producto seleccionado no tiene inventario suficiente (por ejemplo, producto 4 tiene stock 0 o pediste más unidades de las disponibles).',
        howToImprove:
          'Consulta primero `GET /api/sandbox/products` para verificar los IDs y stock disponible antes de crear una orden.',
      });
      onOutcome?.('sad');
      return;
    }

    if (resStatus === 400 && (reqMethod === 'POST' || reqMethod === 'PUT')) {
      let jsonBad = false;
      try {
        JSON.parse(reqBody);
      } catch {
        jsonBad = true;
      }
      if (jsonBad) {
        setApiFeedback({
          status: 'error',
          title: 'JSON malformado en el Body (400)',
          whyWrong:
            'El cuerpo de la petición no es un JSON válido (revisa comillas dobles, comas sobrantes o llaves sin cerrar).',
          howToImprove:
            'Valida siempre la sintaxis JSON antes de enviar peticiones POST/PUT para distinguir errores de formato de errores de negocio.',
        });
        onOutcome?.('sad');
        return;
      }
    }

    if (resStatus === 404 || resStatus === 0) {
      setApiFeedback({
        status: 'error',
        title: resStatus === 404 ? 'Endpoint no encontrado (404)' : 'Error de red en la petición',
        whyWrong:
          `La combinación ${reqMethod} ${reqEndpoint} no existe en el servidor Sandbox o la URL tiene un error de escritura.`,
        howToImprove:
          'Verifica el método HTTP (GET vs POST) y la ruta exacta contra las misiones: `/api/sandbox/products`, `/api/sandbox/orders` y `/api/sandbox/auth-check`.',
      });
      onOutcome?.('sad');
      return;
    }

    setApiFeedback({
      status: 'info',
      title: `Respuesta HTTP ${resStatus} recibida`,
      message:
        'La petición se ejecutó correctamente, pero no coincide con ninguna de las 4 misiones pendientes. Usa los botones Preset o ajusta método/ruta/body según las misiones.',
    });
    onOutcome?.(null);
  }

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
      evaluateApiAttempt(method, endpoint, res.status, body);

      setMissions((prev) => {
        const next = new Set(prev);
        if (method === 'GET' && endpoint.startsWith('/api/sandbox/products') && res.status === 200) next.add('m1');
        if (method === 'POST' && endpoint === '/api/sandbox/orders' && res.status === 201) next.add('m2');
        if (method === 'POST' && endpoint === '/api/sandbox/orders' && res.status === 400) next.add('m3');
        if (method === 'GET' && endpoint === '/api/sandbox/auth-check' && res.status === 200) next.add('m4');
        const arr = Array.from(next);
        if (arr.length === missionList.length) {
          onOutcome?.('excited');
          onComplete();
        }
        return arr;
      });
    } catch (err) {
      setResponse({
        status: 0,
        timeMs: 0,
        json: { error: err instanceof Error ? err.message : 'Error de red' },
      });
      evaluateApiAttempt(method, endpoint, 0, body);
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

      {apiFeedback && (
        <PracticeFeedback
          status={apiFeedback.status}
          title={apiFeedback.title}
          whyWrong={apiFeedback.whyWrong}
          howToImprove={apiFeedback.howToImprove}
          message={apiFeedback.message}
        />
      )}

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
export function SqlQaLab({ completed, onComplete, onOutcome }: LabProps) {
  const [query, setQuery] = useState(
    'SELECT email, COUNT(*) AS total FROM users GROUP BY email HAVING COUNT(*) > 1;'
  );
  const [result, setResult] = useState<{ columns: string[]; rows: Record<string, unknown>[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sqlFeedback, setSqlFeedback] = useState<{
    status: 'error' | 'success' | 'info';
    title: string;
    whyWrong?: string;
    howToImprove?: string;
    message?: string;
  } | null>(null);
  const [solvedQueries, setSolvedQueries] = useState<string[]>([]);
  const runningRef = useRef(false);

  async function executeQuery(sqlToRun?: string) {
    if (runningRef.current) return;
    const sql = sqlToRun ?? query;
    if (sqlToRun) setQuery(sqlToRun);
    runningRef.current = true;
    setError(null);
    setSqlFeedback(null);
    try {
      const data = await runSandboxSql(sql);
      setResult(data);

      const lower = sql.toLowerCase();
      const matchedDup = lower.includes('having') && lower.includes('email') && data.rows.length > 0;
      const matchedOrphan = lower.includes('left join') && lower.includes('is null') && data.rows.length > 0;
      const matchedMismatch = lower.includes('payments') && lower.includes('orders') && data.rows.length > 0;

      if (matchedDup || matchedOrphan || matchedMismatch) {
        setSqlFeedback({
          status: 'success',
          title: 'Auditoría SQL detectada',
          message: matchedDup
            ? 'Encontraste los correos duplicados usando GROUP BY + HAVING COUNT(*) > 1.'
            : matchedOrphan
              ? 'Detectaste órdenes huérfanas sin usuario válido mediante LEFT JOIN + WHERE u.id IS NULL.'
              : 'Detectaste descuadres entre el total de la orden y el pago registrado.',
        });
      } else if (data.rows.length === 0) {
        setSqlFeedback({
          status: 'error',
          title: 'La consulta no detectó anomalías (0 filas)',
          whyWrong:
            'Tu consulta SQL es válida sintácticamente, pero el filtro o condición no encontró los registros con defectos (duplicados, huérfanos o montos descuadrados).',
          howToImprove:
            'Para duplicados usa `GROUP BY email HAVING COUNT(*) > 1`; para huérfanos usa `LEFT JOIN users u ON o.user_id = u.id WHERE u.id IS NULL`; para pagos descuadrados compara `o.total <> p.amount`.',
        });
        onOutcome?.('sad');
      } else {
        setSqlFeedback({
          status: 'info',
          title: 'Consulta ejecutada',
          message:
            'La consulta devolvió filas, pero para completar una auditoría QA necesitas filtrar específicamente la anomalía (duplicados con HAVING, huérfanos con LEFT JOIN ... IS NULL, o pagos con o.total <> p.amount).',
        });
        onOutcome?.(null);
      }

      setSolvedQueries((prev) => {
        const next = new Set(prev);
        if (matchedDup) next.add('dup');
        if (matchedOrphan) next.add('orphan');
        if (matchedMismatch) next.add('mismatch');
        const arr = Array.from(next);
        if (arr.length >= 2) {
          onOutcome?.('excited');
          onComplete();
        }
        return arr;
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error SQL';
      setError(msg);
      onOutcome?.('sad');
      const lower = sql.toLowerCase();
      const isWriteAttempt = /\b(insert|update|delete|drop|alter|create)\b/.test(lower);
      setSqlFeedback({
        status: 'error',
        title: 'Error en la consulta SQL',
        whyWrong: isWriteAttempt
          ? `Intentaste modificar la base de datos (${msg}). En auditorías QA de producción o staging solo se ejecutan lecturas seguras.`
          : `El motor SQLite rechazó la consulta: ${msg}. Esto suele ocurrir por un nombre de tabla/columna incorrecto o sintaxis SQL incompleta.`,
        howToImprove: isWriteAttempt
          ? 'Usa únicamente sentencias `SELECT` o `WITH` para auditar integridad sin alterar registros.'
          : 'Verifica exactamente los nombres del esquema: `users(id, name, email, plan, active)`, `orders(id, user_id, total, status)` y `payments(id, order_id, amount, approved)`.',
      });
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

      {sqlFeedback && (
        <PracticeFeedback
          status={sqlFeedback.status}
          title={sqlFeedback.title}
          whyWrong={sqlFeedback.whyWrong}
          howToImprove={sqlFeedback.howToImprove}
          message={sqlFeedback.message}
        />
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

// =========================================================================
// LAB 4B (Basic 4): Test Types & Environments Classifier
// =========================================================================
export function TestPyramidLab({ completed, onComplete, onOutcome }: LabProps) {
  const cases = [
    {
      id: 'tp1',
      scenario: 'Acaba de desplegarse una nueva build en QA/Staging. Antes de invertir 4 horas en pruebas completas, verificas en 5 minutos que la app abra, permita hacer login y cargar el Home.',
      answer: 'Smoke Testing',
      options: ['Smoke Testing', 'Sanity Testing', 'UAT', 'Pruebas de Estrés'],
      correctNote: 'Correcto: el Smoke Testing valida rápidamente si los flujos críticos de la build funcionan lo suficiente para aceptar más pruebas.',
      wrongReasons: {
        'Sanity Testing': 'El Sanity Testing se enfoca en verificar un módulo específico tras un cambio o bugfix puntual, no en una revisión rápida general de la build recién desplegada.',
        UAT: 'UAT (User Acceptance Testing) lo ejecutan usuarios/negocio al final para validar reglas de negocio, no QA en los primeros 5 minutos de un deploy.',
        'Pruebas de Estrés': 'Las pruebas de estrés llevan el sistema al límite de carga; no son una validación rápida de estabilidad básica de build.',
      } as Record<string, string>,
      howToImprove: 'Diferencia cuándo se ejecuta cada tipo: Smoke verifica estabilidad general tras un deploy; Sanity valida un cambio puntual; UAT valida aceptación con negocio.',
    },
    {
      id: 'tp2',
      scenario: 'Un desarrollador corrigió un bug en el cálculo de IVA del carrito. Ejecutas pruebas enfocadas únicamente en el carrito y los totales para confirmar que el fix funciona sin re-probar todo el sitio.',
      answer: 'Sanity Testing',
      options: ['Smoke Testing', 'Sanity Testing', 'Pruebas de Regresión Completa', 'Caja Blanca'],
      correctNote: 'Correcto: Sanity Testing es una comprobación rápida y focalizada sobre el área específica modificada por un bugfix.',
      wrongReasons: {
        'Smoke Testing': 'Smoke prueba amplitud básica de toda la aplicación (login, navegación, rutas principales), no profundidad puntual sobre un fix de IVA.',
        'Pruebas de Regresión Completa': 'La regresión completa re-ejecuta toda la suite para asegurar que nada más se rompió; aquí el enunciado indica probar solo el módulo corregido.',
        'Caja Blanca': 'Caja Blanca implica inspeccionar líneas de código o cobertura unitaria interna, no validar funcionalmente el fix del carrito.',
      } as Record<string, string>,
      howToImprove: 'Asocia Sanity Testing con "salud focalizada después de un fix o cambio pequeño", antes de decidir si vale la pena correr regresión.',
    },
    {
      id: 'tp3',
      scenario: 'Antes de liberar la versión 2.4 a Producción, ejecutas la suite completa de módulos existentes (pagos, perfil, cupones, órdenes) para asegurar que las nuevas features no rompieron nada anterior.',
      answer: 'Pruebas de Regresión',
      options: ['Pruebas de Regresión', 'Smoke Testing', 'Error Guessing', 'Prueba Unitaria'],
      correctNote: 'Correcto: las pruebas de regresión garantizan que los cambios recientes no introdujeron fallos en funcionalidades previas.',
      wrongReasons: {
        'Smoke Testing': 'Smoke solo cubre lo mínimo vital en pocos minutos; verificar toda la suite existente antes de un release es Regresión.',
        'Error Guessing': 'Error Guessing es una técnica informal basada en intuición del tester para idear casos raros, no la ejecución sistemática de funcionalidades existentes.',
        'Prueba Unitaria': 'Las pruebas unitarias prueban funciones o clases aisladas en código; aquí validas flujos completos ya existentes antes del release.',
      } as Record<string, string>,
      howToImprove: 'Recuerda: cada cambio nuevo puede romper código viejo; la suite de Regresión protege el comportamiento existente antes de salir a producción.',
    },
    {
      id: 'tp4',
      scenario: 'El equipo de Negocio y Product Owner prueban el flujo completo en un ambiente espejo antes del lanzamiento oficial para dar el visto bueno comercial.',
      answer: 'UAT (Aceptación de Usuario)',
      options: ['Prueba de Integración', 'UAT (Aceptación de Usuario)', 'Sanity Testing', 'Caja Blanca'],
      correctNote: 'Correcto: UAT confirma que el software cumple las expectativas reales de negocio y criterios de aceptación antes de Producción.',
      wrongReasons: {
        'Prueba de Integración': 'Las pruebas de integración validan comunicación técnica entre módulos, APIs o bases de datos, no la validación comercial del Product Owner.',
        'Sanity Testing': 'Sanity es una validación técnica rápida tras un fix, no la aprobación final del negocio.',
        'Caja Blanca': 'Negocio y Product Owner prueban desde la perspectiva de usuario final sin inspeccionar el código fuente.',
      } as Record<string, string>,
      howToImprove: 'Identifica los ambientes y responsables: Dev/QA validan técnica y funcionalmente en Staging, y Negocio valida requisitos en UAT.',
    },
  ];

  const [picks, setPicks] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const allAnswered = cases.every((c) => Boolean(picks[c.id]));
  const score = cases.filter((c) => picks[c.id] === c.answer).length;

  function validate() {
    setChecked(true);
    if (score === cases.length) {
      onOutcome?.('excited');
      onComplete();
    } else {
      onOutcome?.('sad');
    }
  }

  return (
    <div className="space-y-4">
      {cases.map((c, idx) => {
        const picked = picks[c.id];
        const isRight = checked && picked === c.answer;
        const isWrong = checked && picked !== c.answer;

        return (
          <div
            key={c.id}
            className={`p-4 rounded-xl border space-y-3 transition ${
              isRight
                ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/30'
                : isWrong
                  ? 'border-rose-300 dark:border-rose-700 bg-rose-50/50 dark:bg-rose-950/30'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40'
            }`}
          >
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
              {idx + 1}. {c.scenario}
            </p>
            <div className="flex flex-wrap gap-2">
              {c.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setPicks((p) => ({ ...p, [c.id]: opt }));
                    setChecked(false);
                    onOutcome?.(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    picked === opt
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {isRight && (
              <PracticeFeedback status="success" title={`Correcto (${c.answer})`} message={c.correctNote} />
            )}
            {isWrong && picked && (
              <PracticeFeedback
                status="error"
                title={`Elegiste "${picked}"`}
                whyWrong={c.wrongReasons[picked] ?? 'Este tipo de prueba no corresponde al momento descrito.'}
                howToImprove={c.howToImprove}
              />
            )}
          </div>
        );
      })}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled={!allAnswered}
          onClick={validate}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
        >
          Validar Escenarios de Prueba
        </button>
        {checked && (
          <span
            className={`text-xs font-bold ${
              score === cases.length
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {score}/{cases.length} correctas
          </span>
        )}
        {completed && !checked && (
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            Laboratorio aprobado.
          </span>
        )}
      </div>
    </div>
  );
}

// =========================================================================
// LAB 8B (Mid 4): API Mocking, Network Resilience & Edge Cases
// =========================================================================
export function ApiMockLab({ completed, onComplete, onOutcome }: LabProps) {
  type MockMode = '200-ok' | '200-empty' | '500-err' | 'slow-3g';
  const [mockMode, setMockMode] = useState<MockMode>('200-ok');
  const [transferClicks, setTransferClicks] = useState(0);
  const [selectedBugs, setSelectedBugs] = useState<string[]>([]);
  const [validated, setValidated] = useState(false);

  const findings = [
    {
      id: 'm1',
      isReal: true,
      label: 'Mock 200 []: La pantalla muestra "undefined" en lugar de un Empty State amigable',
      missingHint: 'Activa el mock "200 Lista Vacía []" para ver cómo la UI intenta leer `movimientos[0].concepto`.',
    },
    {
      id: 'm4',
      isReal: false,
      label: 'Mock 200 OK: Los montos muestran símbolo "$" antes del número',
      falsePositiveWhy: 'Formatear moneda con "$" delante es el diseño esperado de la interfaz, no un bug de resiliencia.',
      falsePositiveImprove: 'Separa el comportamiento normal bajo respuesta 200 OK de los fallos provocados por mocks extremos.',
    },
    {
      id: 'm2',
      isReal: true,
      label: 'Mock 500: El botón se queda en "Cargando..." infinito sin mostrar mensaje de error ni reintento',
      missingHint: 'Activa "500 Error Servidor" para comprobar que la UI no maneja el fallo HTTP.',
    },
    {
      id: 'm5',
      isReal: false,
      label: 'Mock 500: El navegador devuelve código de estado 500 en el simulador de red',
      falsePositiveWhy: 'El código 500 es justamente el mock que tú mismo inyectaste para probar; el bug real es cómo reacciona la UI ante ese 500.',
      falsePositiveImprove: 'Al hacer mocking, el código simulado es la precondición de prueba; el defecto es la falta de manejo visual/funcional en la app.',
    },
    {
      id: 'm3',
      isReal: true,
      label: 'Mock Slow 3G: Al dar doble clic en "Transferir", permite enviar transferencias duplicadas (falta deshabilitar botón)',
      missingHint: 'Activa "Slow 3G" y haz clic dos veces seguidas en "Simular Transferencia".',
    },
  ];

  const pickedFalse = findings.filter((f) => !f.isReal && selectedBugs.includes(f.id));
  const missedReal = findings.filter((f) => f.isReal && !selectedBugs.includes(f.id));
  const isAllValid = pickedFalse.length === 0 && missedReal.length === 0;

  function validate() {
    setValidated(true);
    if (isAllValid) {
      onOutcome?.('excited');
      onComplete();
    } else {
      onOutcome?.('sad');
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-6 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-4">
        <div className="space-y-2">
          <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Interceptor de Red (Mocking)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: '200-ok', label: '200 OK Normal' },
              { id: '200-empty', label: '200 Lista Vacía []' },
              { id: '500-err', label: '500 Error Servidor' },
              { id: 'slow-3g', label: 'Slow 3G (Latencia)' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMockMode(m.id as MockMode);
                  setTransferClicks(0);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  mockMode === m.id
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Simulated App Screen */}
        <div className="p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 space-y-3 text-xs">
          <p className="font-bold text-slate-800 dark:text-slate-100">
            App Bancaria (Vista bajo prueba)
          </p>
          {mockMode === '200-ok' && (
            <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              Último movimiento: <strong>Nómina</strong> — $1,250.00
            </div>
          )}
          {mockMode === '200-empty' && (
            <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 font-mono text-rose-700 dark:text-rose-300">
              Último movimiento: undefined — $NaN (Crash: items[0] es undefined)
            </div>
          )}
          {mockMode === '500-err' && (
            <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300">
              ⏳ Cargando movimientos... (Spinner infinito tras HTTP 500, sin botón de Reintentar)
            </div>
          )}
          {mockMode === 'slow-3g' && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setTransferClicks((c) => c + 1)}
                className="px-3 py-2 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer"
              >
                Simular Transferencia ($100)
              </button>
              {transferClicks > 0 && (
                <p className="font-mono text-rose-600 dark:text-rose-400">
                  Peticiones POST /transfer enviadas: {transferClicks}{' '}
                  {transferClicks > 1 ? '— ¡BUG! Permitió doble cobro por no deshabilitar el botón.' : '(Haz clic otra vez rápido)'}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-6 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 space-y-3">
        <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
          Marca ÚNICAMENTE los 3 defectos reales descubiertos al inyectar los mocks:
        </p>
        <div className="space-y-2">
          {findings.map((f) => {
            const isChecked = selectedBugs.includes(f.id);
            const showFalse = validated && isChecked && !f.isReal;
            const showGood = validated && isChecked && f.isReal;

            return (
              <div key={f.id} className="space-y-1.5">
                <label
                  className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer ${
                    showFalse
                      ? 'border-rose-300 dark:border-rose-700 bg-rose-50/70 dark:bg-rose-950/30'
                      : showGood
                        ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => {
                      setValidated(false);
                      onOutcome?.(null);
                      setSelectedBugs((prev) =>
                        prev.includes(f.id) ? prev.filter((x) => x !== f.id) : [...prev, f.id]
                      );
                    }}
                    className="mt-0.5 accent-indigo-600"
                  />
                  <span>{f.label}</span>
                </label>
                {showFalse && (
                  <PracticeFeedback
                    status="error"
                    title="Falso positivo en Mocking"
                    whyWrong={f.falsePositiveWhy}
                    howToImprove={f.falsePositiveImprove}
                  />
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={validate}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
        >
          Validar Hallazgos de Mocks
        </button>

        {validated && !isAllValid && missedReal.length > 0 && (
          <PracticeFeedback
            status="error"
            title={`Te faltan ${missedReal.length} defecto(s) de resiliencia`}
            whyWrong="No marcaste todos los fallos reales al probar los estados extremos de red."
            howToImprove={missedReal.map((m) => m.missingHint).join(' ')}
          />
        )}

        {((validated && isAllValid) || (completed && !validated)) && (
          <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            ¡Auditoría con Mocks completada!
          </p>
        )}
      </div>
    </div>
  );
}
