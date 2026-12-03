import { useRef } from 'react';
import {
  BellRing,
  ClipboardCheck,
  Package,
  Save,
  Search,
  Tag,
  Upload,
} from 'lucide-react';
import type { AreaType, BlitzItem, FilterStatus } from '../types/blitz';
import type { BlitzKpis } from '../utils/blitzLogic';
import { ItemCard } from './ItemCard';

interface RackScreenProps {
  items: BlitzItem[];
  kpis: BlitzKpis;
  alertDays: number;
  filterStatus: FilterStatus;
  filterArea: 'todas' | AreaType;
  searchQuery: string;
  hasDemoItems: boolean;
  onChangeFilterStatus: (status: FilterStatus) => void;
  onChangeFilterArea: (area: 'todas' | AreaType) => void;
  onChangeSearch: (q: string) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onClearDemo: () => void;
  onViewPhoto: (item: BlitzItem) => void;
  onRetirar: (id: string) => void;
  onReativar: (id: string) => void;
  onRebaixa: (id: string) => void;
  onOpenLabel: (item: BlitzItem) => void;
  onEdit: (item: BlitzItem) => void;
  onDelete: (item: BlitzItem) => void;
}

export function RackScreen({
  items,
  kpis,
  alertDays,
  filterStatus,
  filterArea,
  searchQuery,
  hasDemoItems,
  onChangeFilterStatus,
  onChangeFilterArea,
  onChangeSearch,
  onExportBackup,
  onImportBackup,
  onClearDemo,
  onViewPhoto,
  onRetirar,
  onReativar,
  onRebaixa,
  onOpenLabel,
  onEdit,
  onDelete,
}: RackScreenProps) {
  const restoreInputRef = useRef<HTMLInputElement | null>(null);

  const filterTabs: Array<{ id: FilterStatus; label: string }> = [
    { id: 'todos', label: 'Ativos' },
    { id: 'alerta2d', label: `Alerta ≤ ${alertDays}d / Vencidos` },
    { id: 'auditoria', label: 'Auditoria Sábado (≤15d)' },
    { id: 'rebaixa', label: 'Rebaixa Portal BH (≤20d)' },
    { id: 'retirado', label: 'Retirados' },
  ];

  return (
    <section aria-label="Rack e Planilha" className="space-y-4">
      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => onChangeFilterStatus('alerta2d')}
          className="text-left bg-white rounded-2xl p-4 border border-slate-200 border-t-4 border-t-red-500 shadow-sm hover:shadow-md transition cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-red-700">Alerta ≤ {alertDays}d</span>
            <span className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
              <BellRing className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-1 font-mono tabular-nums">
            {kpis.urgentCount}
          </p>
          <p className="text-xs text-slate-500">Retirar / Ação urgente</p>
        </button>

        <button
          type="button"
          onClick={() => onChangeFilterStatus('rebaixa')}
          className="text-left bg-white rounded-2xl p-4 border border-slate-200 border-t-4 border-t-amber-500 shadow-sm hover:shadow-md transition cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-700">Rebaixa ≤ 20d</span>
            <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Tag className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-1 font-mono tabular-nums">
            {kpis.rebaixaCount}
          </p>
          <p className="text-xs text-slate-500">Portal BH (Rebaixa)</p>
        </button>

        <button
          type="button"
          onClick={() => onChangeFilterStatus('auditoria')}
          className="text-left bg-white rounded-2xl p-4 border border-slate-200 border-t-4 border-t-blue-600 shadow-sm hover:shadow-md transition cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-800">Auditoria ≤ 15d</span>
            <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
              <ClipboardCheck className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-1 font-mono tabular-nums">
            {kpis.auditoriaCount}
          </p>
          <p className="text-xs text-slate-500">Conferência sábado</p>
        </button>

        <button
          type="button"
          onClick={() => onChangeFilterStatus('todos')}
          className="text-left bg-white rounded-2xl p-4 border border-slate-200 border-t-4 border-t-emerald-600 shadow-sm hover:shadow-md transition cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-700">Ativos no Rack</span>
            <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-1 font-mono tabular-nums">
            {kpis.activeCount}
          </p>
          <p className="text-xs text-slate-500 tabular-nums">
            {kpis.totalUnits} unid. monitoradas
          </p>
        </button>
      </div>

      {/* Main Filter + Items Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col md:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              aria-label="Buscar produtos no rack"
              placeholder="Buscar por produto, setor ou responsável..."
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              className="w-full min-h-[42px] pl-10 pr-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filtrar por área"
              value={filterArea}
              onChange={(e) => onChangeFilterArea(e.target.value as 'todas' | AreaType)}
              className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="todas">Todas as Áreas</option>
              <option value="Mercearia">Mercearia (≤45d)</option>
              <option value="Perecíveis">Perecíveis (≤30d)</option>
            </select>

            <button
              type="button"
              onClick={onExportBackup}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-900 text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5 cursor-pointer"
              title="Baixar backup completo com fotos (.json)"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Backup</span>
            </button>

            <button
              type="button"
              onClick={() => restoreInputRef.current?.click()}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition whitespace-nowrap flex items-center gap-1.5 cursor-pointer"
              title="Restaurar backup (.json)"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Restaurar</span>
            </button>

            <input
              ref={restoreInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              tabIndex={-1}
              aria-hidden="true"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportBackup(file);
                e.target.value = '';
              }}
            />

            {hasDemoItems && (
              <button
                type="button"
                onClick={onClearDemo}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition whitespace-nowrap cursor-pointer"
              >
                Limpar Exemplos
              </button>
            )}
          </div>
        </div>

        {/* Status Filter Segmented Controls */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {filterTabs.map((tab) => {
            const active = filterStatus === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeFilterStatus(tab.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-blue-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Items List */}
        {items.length === 0 ? (
          <div className="text-center py-10 text-slate-500 text-sm bg-slate-50 rounded-xl border border-slate-100">
            Nenhum produto encontrado para este filtro.
          </div>
        ) : (
          <div className="space-y-2.5 pt-1">
            {items.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                alertDays={alertDays}
                onViewPhoto={onViewPhoto}
                onRetirar={onRetirar}
                onReativar={onReativar}
                onRebaixa={onRebaixa}
                onOpenLabel={onOpenLabel}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
