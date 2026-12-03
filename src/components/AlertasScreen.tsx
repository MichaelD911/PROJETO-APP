import { Bell, BellRing, CalendarPlus, Smartphone, Volume2 } from 'lucide-react';
import type { BlitzItem } from '../types/blitz';
import { ItemCard } from './ItemCard';

interface AlertasScreenProps {
  alertDays: number;
  notifPermission: 'supported-default' | 'granted' | 'denied' | 'unsupported';
  urgentItems: BlitzItem[];
  onChangeAlertDays: (days: number) => void;
  onEnableNotifications: () => void;
  onTestAlert: () => void;
  onDownloadIcs: () => void;
  onViewPhoto: (item: BlitzItem) => void;
  onRetirar: (id: string) => void;
  onReativar: (id: string) => void;
  onRebaixa: (id: string) => void;
  onOpenLabel: (item: BlitzItem) => void;
  onEdit: (item: BlitzItem) => void;
  onDelete: (item: BlitzItem) => void;
}

export function AlertasScreen({
  alertDays,
  notifPermission,
  urgentItems,
  onChangeAlertDays,
  onEnableNotifications,
  onTestAlert,
  onDownloadIcs,
  onViewPhoto,
  onRetirar,
  onReativar,
  onRebaixa,
  onOpenLabel,
  onEdit,
  onDelete,
}: AlertasScreenProps) {
  const permBadge = {
    granted: { text: 'Notificações Ativas', cls: 'bg-emerald-100 text-emerald-800' },
    denied: { text: 'Bloqueadas (Use .ics)', cls: 'bg-red-100 text-red-700' },
    'supported-default': { text: 'Aguardando ativação', cls: 'bg-slate-100 text-slate-700' },
    unsupported: { text: 'Use Lembretes (.ics) no celular', cls: 'bg-amber-100 text-amber-800' },
  }[notifPermission];

  return (
    <section aria-label="Central de Alertas" className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
              <BellRing className="w-5 h-5 text-red-600 shrink-0" />
              <span>Central de Notificações de Vencimento</span>
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Receba avisos automáticos antes do vencimento para retirar do rack e da área de venda sem perda.
            </p>
          </div>
          <span
            className={`self-start sm:self-center text-xs font-bold px-3 py-1 rounded-lg whitespace-nowrap ${permBadge.cls}`}
          >
            {permBadge.text}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div>
            <label htmlFor="select-alert-days" className="block text-xs font-bold text-slate-700 mb-1.5">
              Antecedência do Alerta
            </label>
            <select
              id="select-alert-days"
              value={alertDays}
              onChange={(e) => onChangeAlertDays(parseInt(e.target.value, 10) || 2)}
              className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value={1}>1 dia antes (Perecíveis POP)</option>
              <option value={2}>2 dias antes (Seu Padrão)</option>
              <option value={3}>3 dias antes (Mercearia POP)</option>
            </select>
          </div>

          <div className="flex flex-col justify-end">
            <button
              type="button"
              onClick={onEnableNotifications}
              className="w-full min-h-[42px] py-2 px-3 rounded-lg bh-gradient text-white text-xs font-bold hover:opacity-95 transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Bell className="w-4 h-4 text-yellow-300" />
              <span>Ativar Notificação no Celular</span>
            </button>
          </div>

          <div className="flex flex-col justify-end">
            <button
              type="button"
              onClick={onTestAlert}
              className="w-full min-h-[42px] py-2 px-3 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>Testar Alerta Agora</span>
            </button>
          </div>
        </div>

        {/* ICS Export Tip */}
        <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-blue-950 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-blue-700 shrink-0" />
              <span>Quer receber o alerta mesmo com o navegador fechado?</span>
            </p>
            <p className="text-blue-900 leading-relaxed">
              Baixe o arquivo <strong>.ics</strong> e abra no celular: ele cria lembretes automáticos no Google Agenda / Calendário exatamente{' '}
              <strong>
                {alertDays} {alertDays === 1 ? 'dia antes' : 'dias antes'}
              </strong>{' '}
              de cada vencimento.
            </p>
          </div>

          <button
            type="button"
            onClick={onDownloadIcs}
            className="min-h-[42px] px-4 py-2.5 rounded-xl bg-blue-800 hover:bg-blue-900 text-white font-bold text-xs transition shrink-0 flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap cursor-pointer"
          >
            <CalendarPlus className="w-4 h-4" />
            <span>Baixar Lembretes (.ics)</span>
          </button>
        </div>
      </div>

      {/* Urgent Items Queue */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-sm text-slate-900">
            Produtos em Alerta (Vencidos ou ≤ {alertDays} {alertDays === 1 ? 'dia' : 'dias'})
          </h3>
          <span className="text-xs font-bold font-mono tabular-nums px-2.5 py-1 rounded-lg bg-red-100 text-red-800">
            {urgentItems.length} {urgentItems.length === 1 ? 'item' : 'itens'}
          </span>
        </div>

        {urgentItems.length === 0 ? (
          <div className="text-center py-8 space-y-1 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-sm font-bold text-emerald-700">Tudo sob controle!</p>
            <p className="text-xs text-slate-500">
              Nenhum produto ativo vencendo nos próximos {alertDays}{' '}
              {alertDays === 1 ? 'dia' : 'dias'}.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {urgentItems.map((item) => (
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
