import {
  BellRing,
  CalendarCheck2,
  CalendarPlus,
  CalendarRange,
  Clock,
  Pin,
} from 'lucide-react';
import { HOURLY_GOALS } from '../data/popContent';
import { getCurrentHourlyGoal, getTodayScheduleInfo } from '../utils/blitzLogic';

interface MetasScreenProps {
  hourlyDoneIds: string[];
  onToggleHourlyGoal: (id: string) => void;
  onExportRoutineIcs: () => void;
  onRemindCurrentGoal: () => void;
}

export function MetasScreen({
  hourlyDoneIds,
  onToggleHourlyGoal,
  onExportRoutineIcs,
  onRemindCurrentGoal,
}: MetasScreenProps) {
  const now = new Date();
  const doneSet = new Set(hourlyDoneIds);
  const currentInfo = getCurrentHourlyGoal(now);
  const { specialAlert } = getTodayScheduleInfo(now.getDay());
  const pct = Math.round((doneSet.size / HOURLY_GOALS.length) * 100);

  return (
    <section aria-label="Metas e Horários do Turno" className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-800 shrink-0" />
              <span>Metas por Horário &amp; Rotina do APP</span>
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Roteiro organizado por faixa de horário com base na <strong>Rotina APP 2023</strong> e no{' '}
              <strong>Manual APP</strong> para manter o turno em dia.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onExportRoutineIcs}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-blue-800 hover:bg-blue-900 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm whitespace-nowrap cursor-pointer"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>Alarmes Diários (.ics)</span>
            </button>
            <button
              type="button"
              onClick={onRemindCurrentGoal}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <BellRing className="w-4 h-4" />
              <span>Lembrar Horário Atual</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-700">Progresso das Metas de Hoje</span>
            <span data-testid="metas-progress-label" className="text-blue-950 font-mono tabular-nums">
              {doneSet.size} de {HOURLY_GOALS.length} blocos concluídos ({pct}%)
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
            <div
              className="h-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Day Special Alert */}
        <div className="rounded-xl bg-amber-50 border border-amber-300 p-4 text-xs text-amber-950 space-y-1">
          <p className="font-extrabold text-sm flex items-center gap-1.5">
            <Pin className="w-4 h-4 text-amber-700 shrink-0" />
            <span>{specialAlert.title}</span>
          </p>
          <p className="leading-relaxed">{specialAlert.body}</p>
        </div>

        {/* Hourly Schedule Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {HOURLY_GOALS.map((g) => {
            const isCurrent = currentInfo.status === 'now' && currentInfo.goal.id === g.id;
            const isDone = doneSet.has(g.id);
            const cardCls = isCurrent
              ? 'border-2 border-blue-700 bg-blue-50/70 ring-2 ring-blue-600/15'
              : isDone
                ? 'border border-emerald-200 bg-emerald-50/40'
                : 'border border-slate-200 bg-white';

            return (
              <label
                key={g.id}
                className={`block rounded-xl ${cardCls} p-4 cursor-pointer transition hover:shadow-sm`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={isDone}
                    onChange={() => onToggleHourlyGoal(g.id)}
                    className="mt-0.5 w-5 h-5 rounded border-slate-300 text-blue-800 focus:ring-blue-600 shrink-0 cursor-pointer"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded tabular-nums ${
                          isCurrent
                            ? 'bg-blue-900 text-yellow-300'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {g.label}
                      </span>
                      {isCurrent && (
                        <span className="text-[11px] font-extrabold text-amber-800">
                          Horário Atual
                        </span>
                      )}
                      {isDone && (
                        <span className="text-[11px] font-bold text-emerald-700">Concluído</span>
                      )}
                    </div>
                    <h4
                      className={`font-bold text-sm mt-1.5 ${
                        isDone ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {g.title}
                    </h4>
                    <p
                      className={`text-xs mt-1 leading-relaxed ${
                        isDone ? 'text-slate-400' : 'text-slate-600'
                      }`}
                    >
                      {g.desc}
                    </p>
                  </div>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* Weekly & Monthly Routines */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-3">
          <h3 className="font-extrabold text-sm text-blue-950 flex items-center gap-2">
            <CalendarRange className="w-4 h-4 text-blue-700 shrink-0" />
            <span>Rotina Semanal &amp; Inventários Rotativos</span>
          </h3>
          <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 text-xs space-y-1">
            <p className="font-bold text-blue-950">Cronograma de Rotativos (Manual pág. 72):</p>
            <p className="text-slate-700">
              <strong>Seg:</strong> Estoque Seara · <strong>Ter:</strong> Carnes ·{' '}
              <strong>Qua:</strong> Frios · <strong>Qui:</strong> Batata e Tomate ·{' '}
              <strong>Sex:</strong> Picanha
            </p>
          </div>
          <ul className="text-xs text-slate-700 space-y-2 list-disc pl-4 leading-relaxed">
            <li>
              <strong>Toda Segunda:</strong> Preencher Planilha Fechamento de Quebra (semana
              anterior, assinatura Gerente + APP) e enviar e-mail de coleta{' '}
              <strong>Ecolix (Líquidos)</strong> para{' '}
              <code className="font-mono text-[11px] bg-slate-100 px-1 py-0.5 rounded">
                coletadeimproprios@supermercadosbh.com.br
              </code>
              .
            </li>
            <li>Verificar se houve apontamento de estoque em todos os setores.</li>
            <li>
              Preencher planilha de rejeitos recolhidos pela <strong>Patense</strong> e emitir NF +
              MTR.
            </li>
            <li>
              <strong>Todo Sábado:</strong> Consolidação do Checklist (enviar para{' '}
              <code className="font-mono text-[11px] bg-slate-100 px-1 py-0.5 rounded">
                perdas@servcentral.bh
              </code>
              ) e Auditoria do Rack (≤ 15 dias).
            </li>
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-3">
          <h3 className="font-extrabold text-sm text-emerald-950 flex items-center gap-2">
            <CalendarCheck2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Rotina Mensal &amp; Códigos de Inventário</span>
          </h3>
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs space-y-1">
            <p className="font-bold text-emerald-950">
              Modelos de Lista (Estoque por Lista — SSBH):
            </p>
            <p className="text-slate-700 font-mono">
              <strong>Bobinas (15/15d):</strong> 41655 · <strong>Sacolinhas:</strong> 41515 ·{' '}
              <strong>Caixa Preta:</strong> 45996 · <strong>Carrinhos:</strong> 30835
            </p>
          </div>
          <ul className="text-xs text-slate-700 space-y-2 list-disc pl-4 leading-relaxed">
            <li>
              Inventário mensal de <strong>Açougue (IT-0024)</strong>,{' '}
              <strong>FLV (Hortifruti)</strong> e Peixaria.
            </li>
            <li>Inventário de Carrinhos de Clientes, Bobinas, Sacolinhas e Filme PVC.</li>
            <li>
              Consolidar e enviar Planilha de Fechamento de Rejeitos e Planilha de Fechamento de
              Quebras assinada para{' '}
              <code className="font-mono text-[11px] bg-slate-100 px-1 py-0.5 rounded">
                perdas2@servcentral.bh
              </code>
              .
            </li>
            <li>
              Atualizar o <strong>Quadro de Quebras Identificadas</strong> da loja (últimos 3
              meses).
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
