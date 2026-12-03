import { CalendarDays } from 'lucide-react';
import { WEEKLY_SCHEDULE } from '../data/popContent';

export function CronogramaScreen() {
  const todayIdx = new Date().getDay();

  return (
    <section aria-label="Cronograma Semanal da Blitz" className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
        <div>
          <h2 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-blue-800 shrink-0" />
            <span>Cronograma Blitz de Validade Semanal</span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Conforme POP-0002 (item 5.2.2) — Lançamentos devem ser realizados diariamente (IT-0007).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {WEEKLY_SCHEDULE.map((day) => {
            const isToday = day.dayIndex === todayIdx;
            return (
              <div
                key={day.dayIndex}
                className={`rounded-xl border p-4 space-y-2.5 ${
                  isToday
                    ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-600/20'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-extrabold text-sm text-slate-900">{day.dayName}</h3>
                  {isToday && (
                    <span className="text-[11px] font-extrabold px-2 py-0.5 rounded bg-blue-800 text-yellow-300">
                      Hoje
                    </span>
                  )}
                </div>
                <div className="text-xs space-y-2">
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="font-bold text-blue-950 block text-[11px]">
                      Salão de Venda (Mercearia ≤ 45d)
                    </span>
                    <span className="text-slate-700 mt-0.5 block">{day.mercearia}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-100">
                    <span className="font-bold text-amber-950 block text-[11px]">
                      Perecíveis (≤ 30d)
                    </span>
                    <span className="text-slate-700 mt-0.5 block">{day.pereciveis}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Reference Rules */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
          <h3 className="font-extrabold text-xs text-slate-800">
            Regras Rápidas do POP-0002 (IT-0007)
          </h3>
          <ul className="text-xs text-slate-700 space-y-1.5 list-disc pl-4 leading-relaxed">
            <li>
              <strong>Salão de Venda (Mercearia):</strong> coletar produtos com validade{' '}
              <strong>≤ 45 dias</strong>; retirar do rack e área de venda quando faltar{' '}
              <strong>3 dias</strong> (item 5.2.3).
            </li>
            <li>
              <strong>Perecíveis (Frios/Padaria/FLV/Açougue):</strong> coletar produtos com validade{' '}
              <strong>≤ 30 dias</strong>; retirar do painel e área de venda{' '}
              <strong>1 dia antes</strong> do vencimento (item 5.2.4, Nota 2).
            </li>
            <li>
              <strong>Rebaixa (Portal BH):</strong> solicitar autorização para produtos com validade{' '}
              <strong>≤ 20 dias</strong> informando quantidade e validade (item 5.2.5).
            </li>
            <li>
              <strong>Auditoria Semanal (Sábados):</strong> auditar produtos do rack/painel com
              vencimento nos próximos <strong>15 dias</strong> e organizar pendências (item 5.3.2).
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
