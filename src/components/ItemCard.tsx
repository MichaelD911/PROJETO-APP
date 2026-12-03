import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Image as ImageIcon,
  Pencil,
  Printer,
  RotateCcw,
  Tag,
  Trash2,
} from 'lucide-react';
import type { BlitzItem } from '../types/blitz';
import {
  formatCurrency,
  formatDateBR,
  getDaysRemaining,
  getItemStatusDescriptor,
} from '../utils/blitzLogic';

interface ItemCardProps {
  item: BlitzItem;
  alertDays: number;
  onViewPhoto: (item: BlitzItem) => void;
  onRetirar: (id: string) => void;
  onReativar: (id: string) => void;
  onRebaixa: (id: string) => void;
  onOpenLabel: (item: BlitzItem) => void;
  onEdit: (item: BlitzItem) => void;
  onDelete: (item: BlitzItem) => void;
}

export function ItemCard({
  item,
  alertDays,
  onViewPhoto,
  onRetirar,
  onReativar,
  onRebaixa,
  onOpenLabel,
  onEdit,
  onDelete,
}: ItemCardProps) {
  const days = getDaysRemaining(item.expiryDate);
  const isUrgent = item.status !== 'retirado' && days <= alertDays;
  const statusInfo = getItemStatusDescriptor(item, alertDays);

  const cardTone = isUrgent
    ? 'border-red-300 bg-red-50/40'
    : item.status === 'retirado'
      ? 'border-slate-200 bg-slate-50 opacity-80'
      : 'border-slate-200 bg-white';

  const statusColorClass: Record<typeof statusInfo.tone, string> = {
    retirado: 'text-slate-600 bg-slate-200/80',
    expired: 'text-white bg-red-600',
    urgent: 'text-red-800 bg-red-100 border border-red-300',
    'rebaixa-active': 'text-purple-800 bg-purple-100',
    auditoria: 'text-amber-900 bg-amber-100',
    'rebaixa-eligible': 'text-amber-900 bg-yellow-100',
    ok: 'text-emerald-800 bg-emerald-100',
  };

  return (
    <article className={`rounded-xl border ${cardTone} p-3.5 transition hover:shadow-sm`}>
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          {item.photo ? (
            <button
              type="button"
              onClick={() => onViewPhoto(item)}
              className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 shadow-sm shrink-0 bg-white hover:opacity-90 transition cursor-pointer"
              aria-label={`Ampliar foto de ${item.name}`}
              title="Ampliar foto do produto"
            >
              <img
                src={item.photo}
                alt={item.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </button>
          ) : (
            <div
              className="w-14 h-14 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0"
              aria-hidden="true"
            >
              <ImageIcon className="w-5 h-5" />
            </div>
          )}

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold tabular-nums ${statusColorClass[statusInfo.tone]}`}
              >
                {(statusInfo.tone === 'expired' || statusInfo.tone === 'urgent') && (
                  <AlertTriangle className="w-3 h-3 shrink-0" />
                )}
                {statusInfo.tone === 'auditoria' && <ClipboardCheck className="w-3 h-3 shrink-0" />}
                {(statusInfo.tone === 'rebaixa-active' || statusInfo.tone === 'rebaixa-eligible') && (
                  <Tag className="w-3 h-3 shrink-0" />
                )}
                {statusInfo.tone === 'ok' && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                <span>{statusInfo.label}</span>
              </span>
              <span className="text-xs font-semibold text-blue-900">{item.area}</span>
              {item.isDemo && (
                <>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="text-[11px] text-slate-500">Exemplo</span>
                </>
              )}
            </div>

            <h4 className="font-bold text-sm text-slate-900 leading-snug break-words">
              {item.name}
            </h4>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-700 tabular-nums">
              <span>
                <strong className="font-semibold text-slate-900">Venc.:</strong>{' '}
                <span className="font-mono">{formatDateBR(item.expiryDate)}</span>
              </span>
              <span>
                <strong className="font-semibold text-slate-900">Qtd.:</strong> {item.qtyTotal} un.{' '}
                <span className="text-slate-500">
                  (L:{item.qtyLoja} / D:{item.qtyDeposito})
                </span>
              </span>
            </div>

            <p className="text-xs text-slate-500 leading-snug">
              {item.sector}
              {item.responsible ? ` · Resp.: ${item.responsible}` : ''}
              {item.price !== '' && item.price !== undefined
                ? ` · ${formatCurrency(item.price)}`
                : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 shrink-0 pt-1 sm:pt-0">
          {item.status !== 'retirado' ? (
            <button
              type="button"
              onClick={() => onRetirar(item.id)}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1 whitespace-nowrap cursor-pointer"
              aria-label={`Retirar ${item.name}`}
              title="Marcar como retirado da área de venda"
            >
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>Retirar</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onReativar(item.id)}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold transition flex items-center gap-1 whitespace-nowrap cursor-pointer"
              aria-label={`Reativar ${item.name}`}
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>Reativar</span>
            </button>
          )}

          {item.status === 'ativo' && days <= 20 && (
            <button
              type="button"
              onClick={() => onRebaixa(item.id)}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-purple-100 hover:bg-purple-200 text-purple-900 text-xs font-bold transition whitespace-nowrap cursor-pointer"
              aria-label={`Marcar rebaixa para ${item.name}`}
              title="Marcar Rebaixa Portal BH"
            >
              Rebaixa
            </button>
          )}

          <button
            type="button"
            onClick={() => onOpenLabel(item)}
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
            aria-label={`Imprimir etiqueta de ${item.name}`}
            title="Ver/Imprimir Etiqueta Padrão"
          >
            <Printer className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onEdit(item)}
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-slate-100 hover:bg-blue-100 text-blue-800 transition cursor-pointer"
            aria-label={`Editar ${item.name}`}
            title="Editar produto"
          >
            <Pencil className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(item)}
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-slate-100 hover:bg-red-100 text-red-600 transition cursor-pointer"
            aria-label={`Excluir ${item.name}`}
            title="Excluir registro"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
