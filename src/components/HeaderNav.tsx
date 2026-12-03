import {
  ArrowLeft,
  Bell,
  BellRing,
  BookOpen,
  CalendarDays,
  Camera,
  ClipboardList,
  Clock,
  Download,
  HelpCircle,
  Home,
  Search,
} from 'lucide-react';
import { SCREEN_TITLES } from '../data/popContent';
import type { ScreenId } from '../types/blitz';

interface HeaderNavProps {
  activeTab: ScreenId;
  todayHeaderLabel: string;
  activeItemsCount: number;
  urgentCount: number;
  hourlyDoneCount: number;
  hourlyTotalCount: number;
  onSwitchTab: (tab: ScreenId) => void;
  onExportCsv: () => void;
}

const DESKTOP_TABS: Array<{ id: ScreenId; label: string; icon: typeof Home }> = [
  { id: 'inicio', label: 'Início', icon: Home },
  { id: 'coleta', label: 'Coletar', icon: Camera },
  { id: 'metas', label: 'Metas', icon: Clock },
  { id: 'lista', label: 'Rack', icon: ClipboardList },
  { id: 'alertas', label: 'Alertas', icon: BellRing },
  { id: 'consulta', label: 'Fornecedores', icon: Search },
  { id: 'cronograma', label: 'Semana', icon: CalendarDays },
  { id: 'ajuda', label: 'Ajuda POP', icon: HelpCircle },
];

const MOBILE_TABS: Array<{ id: ScreenId; label: string; icon: typeof Home }> = [
  { id: 'inicio', label: 'Início', icon: Home },
  { id: 'coleta', label: 'Coletar', icon: Camera },
  { id: 'metas', label: 'Metas', icon: Clock },
  { id: 'lista', label: 'Rack', icon: ClipboardList },
  { id: 'consulta', label: 'Fornec.', icon: Search },
];

export function HeaderNav({
  activeTab,
  todayHeaderLabel,
  activeItemsCount,
  urgentCount,
  hourlyDoneCount,
  hourlyTotalCount,
  onSwitchTab,
  onExportCsv,
}: HeaderNavProps) {
  return (
    <>
      <header className="bh-gradient text-white sticky top-0 z-30 shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-between gap-4">
          {/* Brand Zone */}
          <button
            type="button"
            onClick={() => onSwitchTab('inicio')}
            className="flex items-center gap-3 min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 rounded-xl"
            aria-label="Voltar ao início da Blitz de Validade"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-yellow-400 text-blue-950 font-extrabold text-sm flex items-center justify-center shadow-sm shrink-0 tracking-tight">
              APP
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-base sm:text-lg leading-tight truncate text-white">
                  Blitz de Validade
                </h1>
                <span className="hidden xs:inline text-xs font-mono font-semibold text-yellow-300 shrink-0">
                  IT-0007
                </span>
              </div>
              <p className="text-xs text-blue-200 truncate">{todayHeaderLabel}</p>
            </div>
          </button>

          {/* Top Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onSwitchTab('ajuda')}
              className="min-h-[40px] min-w-[40px] px-2 sm:px-3 rounded-xl bg-white/10 hover:bg-white/20 transition flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Abrir Guia POP-0002"
              title="Ajuda e Guia POP-0002"
            >
              <BookOpen className="w-4 h-4 text-yellow-300 shrink-0" />
              <span className="hidden sm:inline">Guia POP</span>
            </button>

            <button
              type="button"
              onClick={() => onSwitchTab('alertas')}
              className="relative min-h-[40px] min-w-[40px] px-2 sm:px-3 rounded-xl bg-white/10 hover:bg-white/20 transition flex items-center justify-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={
                urgentCount > 0
                  ? `Central de Alertas (${urgentCount} urgentes)`
                  : 'Central de Alertas'
              }
              title="Central de Alertas"
            >
              <Bell className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Alertas</span>
              {urgentCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold tabular-nums flex items-center justify-center shadow">
                  {urgentCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onExportCsv}
              className="min-h-[40px] min-w-[40px] px-2.5 sm:px-3.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-blue-950 transition flex items-center justify-center gap-1.5 text-xs font-extrabold shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Exportar Planilha CSV"
              title="Exportar Planilha CSV"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Planilha CSV</span>
            </button>
          </div>
        </div>

        {/* Desktop Navigation Strip */}
        <nav aria-label="Navegação principal" className="hidden sm:block border-t border-white/10 bg-blue-950/35">
          <div className="max-w-6xl mx-auto px-4 flex items-center justify-between gap-1 overflow-x-auto no-scrollbar">
            {DESKTOP_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSwitchTab(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3 py-2.5 text-xs border-b-2 transition flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'font-bold border-yellow-400 text-yellow-300'
                      : 'font-semibold border-transparent text-blue-100 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                  {tab.id === 'metas' && (
                    <span className="font-mono text-[10px] tabular-nums px-1.5 py-0.5 rounded bg-yellow-400/20 text-yellow-200 font-bold">
                      {hourlyDoneCount}/{hourlyTotalCount}
                    </span>
                  )}
                  {tab.id === 'lista' && (
                    <span className="font-mono text-[10px] tabular-nums px-1.5 py-0.5 rounded bg-white/15 text-white">
                      {activeItemsCount}
                    </span>
                  )}
                  {tab.id === 'alertas' && urgentCount > 0 && (
                    <span className="font-mono text-[10px] tabular-nums px-1.5 py-0.5 rounded bg-red-500 text-white font-bold">
                      {urgentCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Mobile Bottom Navigation (compact <= 60px to stay within 15% sticky budget) */}
      <nav
        aria-label="Navegação inferior"
        className="sm:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200 z-30 shadow-[0_-2px_10px_rgba(0,0,0,0.06)]"
      >
        <div className="grid grid-cols-5 h-14">
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSwitchTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition cursor-pointer ${
                  isActive ? 'text-blue-900' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
                <span className="whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}

interface SubscreenBarProps {
  activeTab: ScreenId;
  onBackHome: () => void;
}

export function SubscreenBar({ activeTab, onBackHome }: SubscreenBarProps) {
  if (activeTab === 'inicio') return null;

  return (
    <div className="flex items-center justify-between gap-2 bg-white rounded-2xl border border-slate-200 px-3.5 py-2 shadow-sm">
      <button
        type="button"
        onClick={onBackHome}
        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4 shrink-0" />
        <span>Voltar ao Início</span>
      </button>
      <span className="text-xs sm:text-sm font-extrabold text-blue-950 truncate">
        {SCREEN_TITLES[activeTab]}
      </span>
    </div>
  );
}
