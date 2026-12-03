import {
  AlertTriangle,
  BellRing,
  BookOpen,
  CalendarPlus,
  Camera,
  CameraOff,
  ClipboardList,
  Clock,
  ListChecks,
  Search,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import type { AreaType, BlitzItem, ScreenId } from '../types/blitz';
import {
  formatDateBR,
  formatDaysShort,
  getCurrentHourlyGoal,
  getDaysRemaining,
  getShiftGreeting,
  getTodayISO,
  getTodayScheduleInfo,
} from '../utils/blitzLogic';
import { HOURLY_GOALS } from '../data/popContent';

interface HomeScreenProps {
  alertDays: number;
  selectedArea: AreaType;
  collectedTodayCount: number;
  urgentItems: BlitzItem[];
  hourlyDoneCount: number;
  onSelectTodaySector: (area: AreaType) => void;
  onSwitchTab: (tab: ScreenId) => void;
  onCopyWhatsApp: () => void;
  onExportIcs: () => void;
  onViewPhoto: (item: BlitzItem) => void;
  onRetirar: (id: string) => void;
}

export function HomeScreen({
  alertDays,
  selectedArea,
  collectedTodayCount,
  urgentItems,
  hourlyDoneCount,
  onSelectTodaySector,
  onSwitchTab,
  onCopyWhatsApp,
  onExportIcs,
  onViewPhoto,
  onRetirar,
}: HomeScreenProps) {
  const now = new Date();
  const todayISO = getTodayISO(now);
  const scheduleInfo = getTodayScheduleInfo(now.getDay());
  const currentGoalInfo = getCurrentHourlyGoal(now);
  const greeting = getShiftGreeting(now.getHours());

  const dayHeadline = scheduleInfo.todayObj
    ? `Hoje (${scheduleInfo.todayObj.dayName} · ${formatDateBR(todayISO)}) — Setores da Blitz`
    : `Hoje (Domingo · ${formatDateBR(todayISO)}) — Blitz de Validade`;

  const merceariaDesc = scheduleInfo.todayObj
    ? scheduleInfo.todayObj.mercearia
    : 'Acompanhamento de validades críticas e preparação para segunda-feira';

  const pereciveisDesc = scheduleInfo.todayObj
    ? scheduleInfo.todayObj.pereciveis
    : 'Conferência de perecíveis com vencimento ≤ 2 dias';

  const slotPrefix =
    currentGoalInfo.status === 'now'
      ? 'AGORA · '
      : currentGoalInfo.status === 'next'
        ? 'PRÓXIMO · '
        : 'FECHAMENTO · ';

  return (
    <section aria-label="Tela inicial" className="space-y-4">
      {/* 1. Daily Summary Header Banner */}
      <div className="bh-gradient text-white rounded-2xl p-4 sm:p-5 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
              <span className="font-bold text-yellow-300">{greeting}</span>
              <span aria-hidden="true" className="text-blue-300">
                ·
              </span>
              <span className="font-semibold text-blue-100 tabular-nums">
                {collectedTodayCount} {collectedTodayCount === 1 ? 'coleta hoje' : 'coletas hoje'}
              </span>
              <span aria-hidden="true" className="text-blue-300">
                ·
              </span>
              <span className="font-bold text-yellow-200">{scheduleInfo.specialAlert.badge}</span>
            </div>
            <h2 className="font-extrabold text-base sm:text-xl tracking-tight mt-1 text-white text-balance">
              {dayHeadline}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onCopyWhatsApp}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm whitespace-nowrap cursor-pointer"
              title="Copiar resumo pronto para WhatsApp da loja"
            >
              <Share2 className="w-3.5 h-3.5 shrink-0" />
              <span>Resumo Zap</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchTab('cronograma')}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-yellow-300 text-xs font-bold transition whitespace-nowrap cursor-pointer"
            >
              Ver semana →
            </button>
          </div>
        </div>

        {/* Today's Blitz Sectors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div
            className={`rounded-xl p-3 flex items-center justify-between gap-3 border transition ${
              selectedArea === 'Mercearia'
                ? 'border-yellow-400 bg-white/15'
                : 'border-white/20 bg-white/10'
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px]">
                <span className="font-bold text-yellow-300">Mercearia Hoje (≤ 45d)</span>
                {selectedArea === 'Mercearia' && (
                  <span className="text-[10px] font-extrabold bg-yellow-400 text-blue-950 px-1.5 py-0.5 rounded">
                    Ativo
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm font-bold text-white leading-snug mt-0.5">
                {merceariaDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectTodaySector('Mercearia')}
              className="min-h-[40px] px-3.5 py-2 rounded-lg bg-white text-blue-950 hover:bg-blue-50 text-xs font-extrabold shrink-0 transition cursor-pointer"
            >
              Coletar
            </button>
          </div>

          <div
            className={`rounded-xl p-3 flex items-center justify-between gap-3 border transition ${
              selectedArea === 'Perecíveis'
                ? 'border-yellow-400 bg-white/15'
                : 'border-white/20 bg-white/10'
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px]">
                <span className="font-bold text-yellow-300">Perecíveis Hoje (≤ 30d)</span>
                {selectedArea === 'Perecíveis' && (
                  <span className="text-[10px] font-extrabold bg-yellow-400 text-blue-950 px-1.5 py-0.5 rounded">
                    Ativo
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm font-bold text-white leading-snug mt-0.5">
                {pereciveisDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectTodaySector('Perecíveis')}
              className="min-h-[40px] px-3.5 py-2 rounded-lg bg-white text-blue-950 hover:bg-blue-50 text-xs font-extrabold shrink-0 transition cursor-pointer"
            >
              Coletar
            </button>
          </div>
        </div>
      </div>

      {/* 2. Urgent Expiring Banner OR All-Clear Card */}
      {urgentItems.length > 0 ? (
        <div
          data-testid="urgent-banner"
          className="rounded-2xl bg-red-600 text-white p-4 shadow-md urgent-pulse space-y-3"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <p className="font-extrabold text-sm sm:text-base leading-snug">
                  {urgentItems.length === 1
                    ? `1 produto em alerta (≤ ${alertDays} dias)!`
                    : `${urgentItems.length} produtos vencendo em até ${alertDays} dias (ou vencidos)!`}
                </p>
                <p className="text-xs text-red-100">
                  Toque na foto para ampliar ou clique em Retirar assim que recolher o produto.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onSwitchTab('alertas')}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white text-red-700 font-bold text-xs hover:bg-red-50 transition whitespace-nowrap cursor-pointer"
              >
                Ver Alertas
              </button>
              <button
                type="button"
                onClick={onExportIcs}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-red-800/85 text-white font-semibold text-xs hover:bg-red-900 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                <span>Agenda (.ics)</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {urgentItems.map((item) => {
              const d = getDaysRemaining(item.expiryDate);
              return (
                <div
                  key={item.id}
                  className="rounded-xl bg-white/15 backdrop-blur-sm border border-white/25 p-2.5 flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {item.photo ? (
                      <button
                        type="button"
                        onClick={() => onViewPhoto(item)}
                        aria-label={`Ampliar foto de ${item.name}`}
                        className="w-14 h-14 rounded-xl overflow-hidden border-2 border-white/70 shadow-sm shrink-0 bg-white hover:opacity-90 transition cursor-pointer"
                      >
                        <img
                          src={item.photo}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-red-800/60 border border-white/30 flex flex-col items-center justify-center text-red-100 shrink-0 text-[9px] font-semibold">
                        <CameraOff className="w-4 h-4 mb-0.5" />
                        <span>Sem foto</span>
                      </div>
                    )}

                    <div className="min-w-0">
                      <span className="inline-block text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-yellow-400 text-red-950 tabular-nums">
                        {formatDaysShort(d)}
                      </span>
                      <p className="font-bold text-xs sm:text-sm text-white truncate mt-0.5">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-red-100 tabular-nums">
                        Venc.: <span className="font-mono">{formatDateBR(item.expiryDate)}</span> ·{' '}
                        <strong>{item.qtyTotal} un.</strong>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRetirar(item.id)}
                    aria-label={`Retirar ${item.name}`}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 text-emerald-800 font-extrabold text-xs shrink-0 transition shadow-sm cursor-pointer"
                  >
                    Retirar
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div
          data-testid="all-clear-banner"
          className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-sm text-emerald-950">
                Nenhum produto vencendo nos próximos {alertDays} dias!
              </p>
              <p className="text-xs text-emerald-800">
                Continue a ronda da Blitz de Validade de hoje normalmente.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 3. Current Shift Goal Card */}
      <div className="rounded-2xl bg-white border border-amber-300 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-amber-400 text-blue-950 flex items-center justify-center shrink-0 shadow-sm">
            <Clock className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono font-bold text-blue-950 bg-amber-100 px-2 py-0.5 rounded tabular-nums">
                {slotPrefix}
                {currentGoalInfo.goal.label}
              </span>
              <span className="font-semibold text-slate-600 tabular-nums">
                {hourlyDoneCount}/{HOURLY_GOALS.length} metas concluídas
              </span>
            </div>
            <p className="font-extrabold text-sm sm:text-base text-slate-900 mt-1 leading-snug">
              {currentGoalInfo.goal.title}
            </p>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
              {currentGoalInfo.goal.desc}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSwitchTab('metas')}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bh-gradient text-white font-bold text-xs hover:opacity-95 transition flex items-center justify-center gap-1.5 shadow-sm shrink-0 whitespace-nowrap cursor-pointer"
        >
          <ListChecks className="w-4 h-4 text-yellow-300" />
          <span>Abrir Metas do Dia</span>
        </button>
      </div>

      {/* 4. Feature Launcher Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-extrabold text-base text-slate-900">Acessar Funcionalidades</h3>
          <span className="text-xs text-slate-500">Cada opção abre uma tela própria</span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          <button
            type="button"
            aria-label="Nova Coleta (Foto) — Tirar foto, validade e quantidade"
            onClick={() => onSwitchTab('coleta')}
            className="text-left p-4 rounded-xl bg-blue-950 text-white hover:bg-blue-900 active:scale-[0.98] transition shadow-sm space-y-2 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-lg bg-yellow-400 text-blue-950 flex items-center justify-center">
              <Camera className="w-5 h-5" />
            </div>
            <p className="font-extrabold text-sm leading-tight">Nova Coleta (Foto)</p>
            <p className="text-xs text-blue-200">Tirar foto, validade e qtd.</p>
          </button>

          <button
            type="button"
            aria-label="Metas e Horários — Turno 07h às 16h30 e alarmes"
            onClick={() => onSwitchTab('metas')}
            className="text-left p-4 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 active:scale-[0.98] transition space-y-2 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <p className="font-extrabold text-sm text-slate-900 leading-tight">Metas &amp; Horários</p>
            <p className="text-xs text-slate-600">Turno 07h–16h30 e alarmes</p>
          </button>

          <button
            type="button"
            aria-label="Rack e Planilha — Produtos, etiquetas e CSV"
            onClick={() => onSwitchTab('lista')}
            className="text-left p-4 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 active:scale-[0.98] transition space-y-2 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <ClipboardList className="w-5 h-5" />
            </div>
            <p className="font-extrabold text-sm text-slate-900 leading-tight">Rack &amp; Planilha</p>
            <p className="text-xs text-slate-600">Produtos, etiquetas e CSV</p>
          </button>

          <button
            type="button"
            aria-label={`Alertas (${alertDays} ${alertDays === 1 ? 'Dia' : 'Dias'}) — Notificações e agenda .ics`}
            onClick={() => onSwitchTab('alertas')}
            className="text-left p-4 rounded-xl bg-slate-50 hover:bg-red-50 border border-slate-200 hover:border-red-300 active:scale-[0.98] transition space-y-2 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-lg bg-red-100 text-red-700 flex items-center justify-center">
              <BellRing className="w-5 h-5" />
            </div>
            <p className="font-extrabold text-sm text-slate-900 leading-tight">
              Alertas ({alertDays} {alertDays === 1 ? 'Dia' : 'Dias'})
            </p>
            <p className="text-xs text-slate-600">Notificações e agenda .ics</p>
          </button>

          <button
            type="button"
            aria-label="Fornecedores e Códigos — Troca, 952 bebidas e sortimentos"
            onClick={() => onSwitchTab('consulta')}
            className="text-left p-4 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 active:scale-[0.98] transition space-y-2 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-800 flex items-center justify-center">
              <Search className="w-5 h-5" />
            </div>
            <p className="font-extrabold text-sm text-slate-900 leading-tight">Fornecedores &amp; Cód.</p>
            <p className="text-xs text-slate-600">Troca, 952 bebidas e sort.</p>
          </button>

          <button
            type="button"
            aria-label="Ajuda POP e Manual — POP, ITs, Ecolix e regras"
            onClick={() => onSwitchTab('ajuda')}
            className="text-left p-4 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 active:scale-[0.98] transition space-y-2 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <p className="font-extrabold text-sm text-slate-900 leading-tight">Ajuda POP &amp; Manual</p>
            <p className="text-xs text-slate-600">POP, ITs, Ecolix e regras</p>
          </button>
        </div>
      </div>
    </section>
  );
}
