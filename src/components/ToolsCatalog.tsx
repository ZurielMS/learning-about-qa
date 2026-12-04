import { useMemo, useState } from 'react';
import { ExternalLink, Search, Terminal, Wrench } from 'lucide-react';
import { QA_TOOLS } from '../data/tools';
import type { LevelId } from '../types/qa';

const LEVEL_LABELS: Record<LevelId, string> = {
  basic: 'Básico',
  mid: 'Intermedio',
  advanced: 'Avanzado',
  senior: 'Senior',
};

export function ToolsCatalog() {
  const [query, setQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<'all' | LevelId>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(QA_TOOLS.map((t) => t.category)))],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return QA_TOOLS.filter((tool) => {
      if (selectedLevel !== 'all' && tool.level !== selectedLevel) return false;
      if (selectedCategory !== 'all' && tool.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.summary.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        tool.whenToUse.toLowerCase().includes(q)
      );
    });
  }, [query, selectedLevel, selectedCategory]);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
              <Wrench className="h-4 w-4" />
              Centro de Herramientas Oficiales
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Descarga e Instala tu Stack QA
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Todas las URLs son oficiales y verificadas. Recuerda que además puedes practicar en
              nuestros laboratorios integrados sin instalar nada.
            </p>
          </div>
          <div className="text-xs px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-semibold shrink-0">
            {filtered.length} herramientas mostradas
          </div>
        </div>

        {/* Filters */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar herramienta (Playwright, Postman, k6...)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filtrar por nivel"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value as 'all' | LevelId)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">Todos los niveles</option>
              <option value="basic">Nivel Básico</option>
              <option value="mid">Nivel Intermedio</option>
              <option value="advanced">Nivel Avanzado</option>
              <option value="senior">Nivel Senior</option>
            </select>
          </div>

          <div className="md:col-span-4">
            <select
              aria-label="Filtrar por categoría"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'Todas las categorías' : cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((tool) => (
          <article
            key={tool.id}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between hover:border-indigo-300 dark:hover:border-indigo-700 transition shadow-sm"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {tool.category}
                  </span>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">{tool.name}</h2>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
                  {LEVEL_LABELS[tool.level]}
                </span>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {tool.summary}
              </p>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs text-slate-600 dark:text-slate-300">
                <strong className="text-slate-800 dark:text-slate-100">Cuándo usarla: </strong>
                {tool.whenToUse}
              </div>

              {tool.installTip && (
                <div className="flex items-start gap-2 text-xs font-mono bg-slate-900 text-emerald-300 p-2.5 rounded-xl overflow-x-auto">
                  <Terminal className="h-3.5 w-3.5 shrink-0 mt-0.5 text-slate-400" />
                  <span>{tool.installTip}</span>
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {tool.os.map((os) => (
                  <span
                    key={os}
                    className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-400"
                  >
                    {os}
                  </span>
                ))}
              </div>
              <a
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition shrink-0"
              >
                Descargar
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
