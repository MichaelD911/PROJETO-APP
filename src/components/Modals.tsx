import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Aperture,
  Camera,
  Loader2,
  Printer,
  RefreshCw,
  X,
} from 'lucide-react';
import type { BlitzItem, ToastMessage } from '../types/blitz';
import { formatCurrency, formatDateBR } from '../utils/blitzLogic';
import { captureVideoFrame } from '../utils/mediaAndBrowser';

interface CameraModalProps {
  open: boolean;
  onClose: () => void;
  onCapture: (result: { dataUrl: string; width: number; height: number; kb: number }) => void;
  onOpenGallery: () => void;
  onTriggerNativeCamera: () => void;
}

export function CameraModal({
  open,
  onClose,
  onCapture,
  onOpenGallery,
  onTriggerNativeCamera,
}: CameraModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // ignore
        }
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    if (!open) {
      stopStream();
      return;
    }

    let cancelled = false;
    async function start() {
      stopStream();
      setLoading(true);
      setErrorMsg(null);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (!cancelled) {
          setLoading(false);
          setErrorMsg(
            'Este navegador não liberou acesso direto à câmera ao vivo. Use "Tentar Câmera do Sistema" ou "Galeria".'
          );
        }
        return;
      }

      const constraintsList: MediaStreamConstraints[] = [
        { video: { facingMode: { exact: facingMode }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
        { video: { facingMode: { ideal: facingMode }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
        { video: true, audio: false },
      ];

      let stream: MediaStream | null = null;
      let lastErr: unknown = null;
      for (const constraints of constraintsList) {
        try {
          stream = await navigator.mediaDevices.getUserMedia(constraints);
          if (stream) break;
        } catch (err) {
          lastErr = err;
          if (
            err instanceof DOMException &&
            (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')
          ) {
            break;
          }
        }
      }

      if (cancelled) {
        stream?.getTracks().forEach((t) => t.stop());
        return;
      }

      if (!stream) {
        setLoading(false);
        const reason = lastErr instanceof Error && lastErr.name ? lastErr.name : 'permissão negada';
        setErrorMsg(
          `Não foi possível acessar a câmera (${reason}). Libere a permissão no navegador ou use "Tentar Câmera do Sistema".`
        );
        return;
      }

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          await videoRef.current.play();
        } catch {
          // autoplay muted handles playback
        }
      }
      setLoading(false);
    }

    void start();
    return () => {
      cancelled = true;
      stopStream();
    };
  }, [open, facingMode]);

  if (!open) return null;

  const handleCapture = () => {
    if (!videoRef.current) return;
    const frame = captureVideoFrame(videoRef.current);
    if (!frame) return;
    stopStream();
    onCapture(frame);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="camera-modal-title"
    >
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="bh-gradient text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-yellow-300" />
            <h3 id="camera-modal-title" className="font-bold text-sm">
              Câmera — Foto do Produto
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar câmera"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-white/15 hover:bg-white/25 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <div className="relative rounded-xl overflow-hidden bg-slate-950 aspect-[4/3] flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            {loading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-300 text-xs gap-2 bg-slate-950/80">
                <Loader2 className="w-6 h-6 animate-spin text-yellow-400" />
                <span>Abrindo câmera...</span>
              </div>
            )}
            <div className="absolute top-2.5 right-2.5">
              <button
                type="button"
                onClick={() => setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'))}
                className="px-2.5 py-1.5 rounded-lg bg-slate-900/75 hover:bg-slate-900 text-white text-xs font-bold border border-white/20 flex items-center gap-1 cursor-pointer"
                title="Alternar câmera traseira/frontal"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Virar</span>
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950 space-y-2">
              <p className="font-bold">Não foi possível abrir a câmera ao vivo</p>
              <p>{errorMsg}</p>
              <button
                type="button"
                onClick={onTriggerNativeCamera}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Tentar Câmera do Sistema</span>
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCapture}
              disabled={loading || Boolean(errorMsg)}
              className="flex-1 min-h-[44px] py-3 px-4 rounded-xl bh-gradient text-white font-extrabold text-sm hover:opacity-95 disabled:opacity-50 transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <Aperture className="w-5 h-5 text-yellow-300" />
              <span>Tirar Foto</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenGallery();
              }}
              className="min-h-[44px] py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs transition cursor-pointer"
            >
              Galeria
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface PhotoLightboxModalProps {
  photo: { src: string; title: string; caption: string } | null;
  onClose: () => void;
}

export function PhotoLightboxModal({ photo, onClose }: PhotoLightboxModalProps) {
  if (!photo) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="photo-lightbox-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-w-lg w-full bg-white rounded-2xl overflow-hidden shadow-2xl">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
          <h3 id="photo-lightbox-title" className="font-bold text-sm text-slate-900 truncate">
            {photo.title || 'Foto do Produto'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar foto ampliada"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="bg-slate-900 flex items-center justify-center max-h-[70vh] overflow-hidden">
          <img
            src={photo.src}
            alt={photo.title || 'Foto ampliada do produto'}
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[70vh] object-contain"
          />
        </div>
        {photo.caption && (
          <div className="px-4 py-2.5 text-xs text-slate-600 bg-slate-50">{photo.caption}</div>
        )}
      </div>
    </div>
  );
}

interface LabelModalProps {
  item: BlitzItem | null;
  onClose: () => void;
}

export function LabelModal({ item, onClose }: LabelModalProps) {
  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="label-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <h3 id="label-modal-title" className="font-bold text-sm text-slate-900">
            Etiqueta Blitz de Validade
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar etiqueta"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div id="print-label-area" className="p-4">
          <div className="border-2 border-slate-900 rounded-lg overflow-hidden text-sm">
            <div className="bg-blue-950 text-white px-3 py-2 flex items-center justify-between">
              <span className="font-extrabold tracking-wide text-xs">BLITZ DE VALIDADE</span>
              <span className="bg-yellow-400 text-blue-950 font-black text-[11px] px-2 py-0.5 rounded">
                BH
              </span>
            </div>
            <div className="px-3 py-2 bg-slate-50 border-b border-slate-900 flex items-center gap-2.5">
              {item.photo && (
                <img
                  src={item.photo}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded object-cover border border-slate-300 shrink-0"
                />
              )}
              <div className="min-w-0">
                <p className="font-bold text-slate-900 text-xs leading-tight">{item.name}</p>
                <p className="text-[11px] text-slate-600 mt-0.5 truncate">
                  {item.area} · {item.sector}
                </p>
              </div>
            </div>
            <table className="w-full text-xs border-collapse tabular-nums">
              <tbody>
                <tr className="border-b border-slate-900">
                  <td className="font-bold px-3 py-2 border-r border-slate-900 w-1/2 bg-slate-50">
                    Qtd. Depósito
                  </td>
                  <td className="px-3 py-2 font-bold text-center font-mono">{item.qtyDeposito}</td>
                </tr>
                <tr className="border-b border-slate-900">
                  <td className="font-bold px-3 py-2 border-r border-slate-900 bg-slate-50">
                    Qtd. Loja
                  </td>
                  <td className="px-3 py-2 font-bold text-center font-mono">{item.qtyLoja}</td>
                </tr>
                <tr className="border-b border-slate-900">
                  <td className="font-extrabold px-3 py-2 border-r border-slate-900 bg-yellow-100">
                    TOTAL
                  </td>
                  <td className="px-3 py-2 font-extrabold text-center bg-yellow-50 text-blue-950 font-mono">
                    {item.qtyTotal}
                  </td>
                </tr>
                <tr className="border-b border-slate-900">
                  <td className="font-bold px-3 py-2 border-r border-slate-900 bg-slate-50">
                    Data Vencimento
                  </td>
                  <td className="px-3 py-2 font-extrabold text-center text-red-700 font-mono">
                    {formatDateBR(item.expiryDate)}
                  </td>
                </tr>
                <tr className="border-b border-slate-900">
                  <td className="font-bold px-3 py-2 border-r border-slate-900 bg-slate-50">
                    Responsável
                  </td>
                  <td className="px-3 py-2 text-center font-medium">{item.responsible || '-'}</td>
                </tr>
                <tr>
                  <td className="font-bold px-3 py-2 border-r border-slate-900 bg-slate-50">
                    Valor R$
                  </td>
                  <td className="px-3 py-2 text-center font-bold font-mono">
                    {formatCurrency(item.price)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="px-4 pb-4 flex gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 min-h-[42px] py-2.5 rounded-xl bh-gradient text-white font-bold text-xs hover:opacity-95 transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir Etiqueta</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}

interface ConfirmModalProps {
  confirmState: { title: string; message: string; onConfirm: () => void } | null;
  onClose: () => void;
}

export function ConfirmModal({ confirmState, onClose }: ConfirmModalProps) {
  if (!confirmState) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="bg-white rounded-2xl w-full max-w-sm p-5 shadow-2xl space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 id="confirm-modal-title" className="font-bold text-slate-900 text-sm">
              {confirmState.title}
            </h3>
            <p className="text-xs text-slate-600 mt-1">{confirmState.message}</p>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              const fn = confirmState.onConfirm;
              onClose();
              fn();
            }}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>
  );
}

interface ToastContainerProps {
  toasts: ToastMessage[];
}

export function ToastContainer({ toasts }: ToastContainerProps) {
  const toneClass: Record<ToastMessage['type'], string> = {
    success: 'bg-emerald-700 text-white',
    error: 'bg-red-600 text-white',
    warning: 'bg-amber-400 text-slate-950',
    info: 'bg-blue-900 text-white',
  };

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 sm:bottom-5 right-4 z-50 space-y-2 max-w-xs w-[calc(100%-2rem)] sm:w-full pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto px-3.5 py-2.5 rounded-xl shadow-xl text-xs font-bold flex items-center gap-2.5 ${toneClass[t.type]}`}
        >
          {t.photoSrc && (
            <img
              src={t.photoSrc}
              alt="Produto"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-lg object-cover border border-white/40 shrink-0 bg-white"
            />
          )}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
