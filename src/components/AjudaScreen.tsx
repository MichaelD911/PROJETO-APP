import { useState } from 'react';
import { BookOpen, ChevronDown, Search, X } from 'lucide-react';
import { POP_DECISIONS } from '../data/popContent';
import { searchPopGuides } from '../utils/blitzLogic';
import { FormattedText } from './FormattedText';

export function AjudaScreen() {
  const [query, setQuery] = useState('');
  const [activeDecisionKey, setActiveDecisionKey] = useState<string | null>(null);

  const filteredGuides = searchPopGuides(query);
  const activeDecision = POP_DECISIONS.find((d) => d.key === activeDecisionKey) || null;

  const chipTone = {
    blue: 'bg-blue-50 text-blue-950 border-blue-200 hover:bg-blue-100',
    red: 'bg-red-50 text-red-900 border-red-200 hover:bg-red-100',
    amber: 'bg-amber-50 text-amber-950 border-amber-200 hover:bg-amber-100',
    emerald: 'bg-emerald-50 text-emerald-950 border-emerald-200 hover:bg-emerald-100',
  };

  return (
    <section aria-label="Guia de Bolso POP-0002" className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
        <div>
          <h2 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-800 shrink-0" />
            <span>Guia de Bolso do APP — POP-0002</span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Consulte rapidamente quais produtos são <strong>Troca</strong>, quais{' '}
            <strong>Impróprios vão para a Central (CD)</strong>, cores de selos e regras do dia a
            dia.
          </p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            aria-label="Pesquisar no Guia POP-0002"
            placeholder="Pesquise um produto ou dúvida (ex: sabão em pó, cerveja, carne com gás, selo verde, Nestlé)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        {/* Interactive Decision Helper */}
        <div className="space-y-2.5 pt-1">
          <p className="text-xs font-extrabold text-blue-950">
            Atalho Rápido — Qual destinação dar ao produto?
          </p>
          <div className="flex flex-wrap gap-2">
            {POP_DECISIONS.map((d) => {
              const selected = activeDecisionKey === d.key;
              return (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setActiveDecisionKey(selected ? null : d.key)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    selected
                      ? 'bg-blue-950 text-yellow-300 border-blue-950 shadow-sm'
                      : chipTone[d.tone]
                  }`}
                >
                  {d.chipLabel}
                </button>
              );
            })}
          </div>

          {activeDecision && (
            <div
              data-testid="pop-decision-result"
              className="rounded-xl bg-blue-950 text-white p-4 text-xs space-y-2 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-extrabold text-yellow-300 text-sm">{activeDecision.title}</p>
                <button
                  type="button"
                  onClick={() => setActiveDecisionKey(null)}
                  aria-label="Fechar recomendação"
                  className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-blue-200 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-blue-50 leading-relaxed">{activeDecision.body}</p>
              <p className="text-[11px] text-blue-300 font-semibold">{activeDecision.ref}</p>
            </div>
          )}
        </div>
      </div>

      {/* Searchable POP-0002 Knowledge Cards */}
      {filteredGuides.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-600">
          Nenhum procedimento encontrado para &quot;<strong>{query}</strong>&quot;. Tente termos
          como <em>troca, hibisco, selo, cerveja, carne com gás</em> ou <em>fornecedor</em>.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredGuides.map((g) => (
            <details
              key={g.id}
              open={Boolean(query.trim()) || g.id === 'troca_central' || g.id === 'troca_fornecedor'}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden group"
            >
              <summary className="px-4 sm:px-5 py-3.5 cursor-pointer list-none flex items-center justify-between gap-3 hover:bg-slate-50 transition">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded ${g.tagColor} shrink-0`}
                  >
                    {g.tag}
                  </span>
                  <h3 className="font-bold text-sm text-slate-900">{g.title}</h3>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-4 sm:px-5 pb-4 pt-2 border-t border-slate-100">
                <ul className="space-y-2 text-xs text-slate-700 leading-relaxed list-disc pl-4">
                  {g.bullets.map((b, idx) => (
                    <li key={idx}>
                      <FormattedText text={b} />
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          ))}
        </div>
      )}
    </section>
  );
}
