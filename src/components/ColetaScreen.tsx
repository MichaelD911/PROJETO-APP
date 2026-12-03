import React, { useRef } from 'react';
import {
  Camera,
  CheckCircle2,
  ImagePlus,
  Send,
} from 'lucide-react';
import { SECTORS_BY_AREA } from '../data/popContent';
import type { AreaType, BlitzItem } from '../types/blitz';
import { addDaysISO, getExpiryFeedback } from '../utils/blitzLogic';
import { ItemCard } from './ItemCard';

export interface ColetaFormValues {
  editId: string;
  name: string;
  area: AreaType;
  sector: string;
  expiryDate: string;
  qtyLoja: number;
  qtyDeposito: number;
  responsible: string;
  price: string;
  photo: string;
  photoMeta: string;
}

interface ColetaScreenProps {
  form: ColetaFormValues;
  alertDays: number;
  recentItems: BlitzItem[];
  onChangeForm: (patch: Partial<ColetaFormValues>) => void;
  onChangeArea: (area: AreaType) => void;
  onOpenLiveCamera: () => void;
  onSelectPhotoFile: (file: File) => void;
  onRemovePhoto: () => void;
  onPreviewPhoto: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onResetForm: () => void;
  onViewAllItems: () => void;
  onViewItemPhoto: (item: BlitzItem) => void;
  onRetirar: (id: string) => void;
  onReativar: (id: string) => void;
  onRebaixa: (id: string) => void;
  onOpenLabel: (item: BlitzItem) => void;
  onEditItem: (item: BlitzItem) => void;
  onDeleteItem: (item: BlitzItem) => void;
  nativeCameraInputRef: React.RefObject<HTMLInputElement | null>;
  galleryInputRef: React.RefObject<HTMLInputElement | null>;
}

const QUICK_DAYS = [
  { days: 1, label: '+1d', tone: 'bg-red-50 hover:bg-red-100 text-red-700 border-red-200' },
  { days: 2, label: '+2d', tone: 'bg-red-50 hover:bg-red-100 text-red-700 border-red-200' },
  { days: 7, label: '+7d', tone: 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200' },
  { days: 15, label: '+15d', tone: 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200' },
  { days: 30, label: '+30d', tone: 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200' },
];

export function ColetaScreen({
  form,
  alertDays,
  recentItems,
  onChangeForm,
  onChangeArea,
  onOpenLiveCamera,
  onSelectPhotoFile,
  onRemovePhoto,
  onPreviewPhoto,
  onSubmit,
  onResetForm,
  onViewAllItems,
  onViewItemPhoto,
  onRetirar,
  onReativar,
  onRebaixa,
  onOpenLabel,
  onEditItem,
  onDeleteItem,
  nativeCameraInputRef,
  galleryInputRef,
}: ColetaScreenProps) {
  const expiryInputRef = useRef<HTMLInputElement | null>(null);
  const qtyTotal = form.qtyLoja + form.qtyDeposito;
  const feedback = getExpiryFeedback(form.expiryDate, form.area, alertDays);

  const feedbackStyle = {
    danger: 'bg-red-100 text-red-800 border border-red-200',
    warning: 'bg-amber-100 text-amber-950 border border-amber-200',
    caution: 'bg-amber-50 text-amber-900 border border-amber-200',
    ok: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
    neutral: 'bg-slate-100 text-slate-700 border border-slate-200',
  };

  return (
    <section aria-label="Tela de coleta" className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Main Form Card */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-extrabold text-slate-900 text-base">
              {form.editId ? 'Editar Produto Coletado' : 'Nova Coleta — Foto do Produto'}
            </h2>
            <p className="text-xs text-slate-500">
              Tire a foto do produto, informe validade e quantidade e envie para a Blitz
            </p>
          </div>
          {form.editId && (
            <button
              type="button"
              onClick={onResetForm}
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Cancelar edição
            </button>
          )}
        </div>

        <form onSubmit={onSubmit} className="p-4 sm:p-5 space-y-4">
          <input
            ref={nativeCameraInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            className="hidden"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onSelectPhotoFile(file);
              e.target.value = '';
            }}
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onSelectPhotoFile(file);
              e.target.value = '';
            }}
          />

          {/* Step 1: Photo */}
          <div className="space-y-2">
            <span className="block text-xs font-bold text-slate-700">1. Foto do Produto</span>

            {!form.photo ? (
              <div className="rounded-2xl border-2 border-dashed border-blue-300 bg-blue-50/50 p-4 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bh-gradient text-yellow-300 flex items-center justify-center mx-auto shadow-sm">
                  <Camera className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Tire a foto ou anexe a imagem do produto
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    No celular, abre direto a câmera traseira
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onOpenLiveCamera}
                    className="min-h-[44px] px-5 py-3 rounded-xl bh-gradient text-white font-bold text-sm hover:opacity-95 active:scale-[0.98] transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                  >
                    <Camera className="w-5 h-5 text-yellow-300" />
                    <span>Abrir Câmera e Tirar Foto</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="min-h-[44px] px-4 py-3 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-bold text-sm border border-slate-300 transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ImagePlus className="w-4 h-4 text-blue-700" />
                    <span>Anexar da Galeria</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-emerald-300 bg-emerald-50/40 p-3 flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="button"
                  onClick={onPreviewPhoto}
                  aria-label="Ampliar pré-visualização da foto"
                  className="w-28 h-28 rounded-xl overflow-hidden border border-slate-200 shadow-sm shrink-0 bg-white cursor-pointer"
                >
                  <img
                    src={form.photo}
                    alt="Foto do produto anexada"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
                <div className="flex-1 text-center sm:text-left space-y-1.5 min-w-0">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Foto anexada</span>
                  </span>
                  <p className="text-xs text-slate-600">
                    {form.photoMeta || 'Imagem otimizada pronta para envio.'}
                  </p>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2 pt-1">
                    <button
                      type="button"
                      onClick={onOpenLiveCamera}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Tirar outra</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => galleryInputRef.current?.click()}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-semibold transition cursor-pointer"
                    >
                      Trocar foto
                    </button>
                    <button
                      type="button"
                      onClick={onRemovePhoto}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition cursor-pointer"
                    >
                      Remover
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Step 2: Expiry & Quantity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="input-expiry" className="block text-xs font-bold text-slate-700">
                2. Data de Vencimento *
              </label>
              <input
                ref={expiryInputRef}
                id="input-expiry"
                type="date"
                required
                value={form.expiryDate}
                onChange={(e) => onChangeForm({ expiryDate: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {QUICK_DAYS.map((q) => (
                  <button
                    key={q.days}
                    type="button"
                    onClick={() => onChangeForm({ expiryDate: addDaysISO(q.days) })}
                    className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${q.tone}`}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
              {feedback && (
                <div
                  data-testid="expiry-live-feedback"
                  className={`text-xs font-semibold px-3 py-2 rounded-lg ${feedbackStyle[feedback.tone]}`}
                >
                  {feedback.message}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-bold text-slate-700">
                3. Quantidade (Loja + Depósito) *
              </span>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <div className="flex items-center border border-slate-300 rounded-xl overflow-hidden bg-white">
                    <button
                      type="button"
                      onClick={() => onChangeForm({ qtyLoja: Math.max(0, form.qtyLoja - 1) })}
                      aria-label="Diminuir Quantidade Loja"
                      className="min-h-[44px] px-2.5 bg-slate-50 hover:bg-slate-200 text-slate-800 font-extrabold text-sm cursor-pointer"
                    >
                      −
                    </button>
                    <input
                      id="input-qty-loja"
                      type="number"
                      min={0}
                      step={1}
                      required
                      aria-label="Quantidade Loja"
                      value={form.qtyLoja}
                      onChange={(e) =>
                        onChangeForm({ qtyLoja: Math.max(0, parseInt(e.target.value, 10) || 0) })
                      }
                      className="w-full py-2.5 text-sm font-mono font-bold text-center tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <button
                      type="button"
                      onClick={() => onChangeForm({ qtyLoja: form.qtyLoja + 1 })}
                      aria-label="Aumentar Quantidade Loja"
                      className="min-h-[44px] px-2.5 bg-slate-50 hover:bg-slate-200 text-slate-800 font-extrabold text-sm cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                  <span className="block text-[11px] text-center text-slate-500 mt-1 font-medium">
                    Qtd. Loja
                  </span>
                </div>

                <div>
                  <div className="flex items-center border border-slate-300 rounded-xl overflow-hidden bg-white">
                    <button
                      type="button"
                      onClick={() => onChangeForm({ qtyDeposito: Math.max(0, form.qtyDeposito - 1) })}
                      aria-label="Diminuir Quantidade Depósito"
                      className="min-h-[44px] px-2.5 bg-slate-50 hover:bg-slate-200 text-slate-800 font-extrabold text-sm cursor-pointer"
                    >
                      −
                    </button>
                    <input
                      id="input-qty-deposito"
                      type="number"
                      min={0}
                      step={1}
                      aria-label="Quantidade Depósito"
                      value={form.qtyDeposito}
                      onChange={(e) =>
                        onChangeForm({
                          qtyDeposito: Math.max(0, parseInt(e.target.value, 10) || 0),
                        })
                      }
                      className="w-full py-2.5 text-sm font-mono font-bold text-center tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <button
                      type="button"
                      onClick={() => onChangeForm({ qtyDeposito: form.qtyDeposito + 1 })}
                      aria-label="Aumentar Quantidade Depósito"
                      className="min-h-[44px] px-2.5 bg-slate-50 hover:bg-slate-200 text-slate-800 font-extrabold text-sm cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                  <span className="block text-[11px] text-center text-slate-500 mt-1 font-medium">
                    Depósito
                  </span>
                </div>

                <div className="flex flex-col">
                  <div
                    data-testid="qty-total-display"
                    className="w-full min-h-[44px] flex items-center justify-center rounded-xl bg-blue-50 border border-blue-200 text-sm font-mono font-extrabold text-blue-950 tabular-nums"
                  >
                    {qtyTotal}
                  </div>
                  <span className="block text-[11px] text-center text-slate-600 mt-1 font-bold">
                    Total
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Step 3: Name */}
          <div className="space-y-1.5">
            <label htmlFor="input-name" className="block text-xs font-bold text-slate-700">
              Nome / Descrição do Produto{' '}
              <span className="text-slate-400 font-normal">(opcional se anexar foto)</span>
            </label>
            <input
              id="input-name"
              type="text"
              placeholder="Ex: Leite Condensado Moça 395g"
              value={form.name}
              onChange={(e) => onChangeForm({ name: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {/* Area & Sector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="input-area" className="block text-xs font-bold text-slate-700">
                Área (Critério POP-0002) *
              </label>
              <select
                id="input-area"
                value={form.area}
                onChange={(e) => onChangeArea(e.target.value as AreaType)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="Mercearia">Salão de Venda / Mercearia (≤ 45 dias)</option>
                <option value="Perecíveis">
                  Perecíveis / Frios / Padaria / FLV / Açougue (≤ 30 dias)
                </option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="input-sector" className="block text-xs font-bold text-slate-700">
                Setor / Seção *
              </label>
              <select
                id="input-sector"
                value={form.sector}
                onChange={(e) => onChangeForm({ sector: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {SECTORS_BY_AREA[form.area].map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Responsible & Price */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="input-responsible" className="block text-xs font-bold text-slate-700">
                Responsável pela Coleta
              </label>
              <input
                id="input-responsible"
                type="text"
                placeholder="Ex: Michael (APP) / Repositor"
                value={form.responsible}
                onChange={(e) => onChangeForm({ responsible: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="input-price" className="block text-xs font-bold text-slate-700">
                Valor Unitário R$ (opcional — Etiqueta)
              </label>
              <input
                id="input-price"
                type="number"
                min={0}
                step="0.01"
                placeholder="Ex: 7.99"
                value={form.price}
                onChange={(e) => onChangeForm({ price: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <button
              type="submit"
              className="flex-1 min-h-[46px] py-3 px-5 rounded-xl bh-gradient text-white font-bold text-sm hover:opacity-95 active:scale-[0.99] transition shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4 text-yellow-300" />
              <span>{form.editId ? 'Atualizar Produto' : 'Enviar Coleta na Blitz'}</span>
            </button>
            <button
              type="button"
              onClick={onResetForm}
              className="min-h-[46px] py-3 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm transition cursor-pointer"
            >
              Limpar
            </button>
          </div>
        </form>
      </div>

      {/* Recent Collected Items Column */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-extrabold text-sm text-slate-900">Últimas Coletas Enviadas</h3>
          <button
            type="button"
            onClick={onViewAllItems}
            className="text-xs font-bold text-blue-800 hover:underline cursor-pointer"
          >
            Ver todos →
          </button>
        </div>

        {recentItems.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-8 bg-slate-50 rounded-xl border border-slate-100">
            Nenhum produto enviado ainda. Tire a foto ou preencha o formulário para começar.
          </p>
        ) : (
          <div className="space-y-2.5">
            {recentItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                alertDays={alertDays}
                onViewPhoto={onViewItemPhoto}
                onRetirar={onRetirar}
                onReativar={onReativar}
                onRebaixa={onRebaixa}
                onOpenLabel={onOpenLabel}
                onEdit={onEditItem}
                onDelete={onDeleteItem}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
