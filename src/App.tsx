import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AjudaScreen } from './components/AjudaScreen';
import { AlertasScreen } from './components/AlertasScreen';
import { ColetaScreen, type ColetaFormValues } from './components/ColetaScreen';
import { ConsultaScreen } from './components/ConsultaScreen';
import { CronogramaScreen } from './components/CronogramaScreen';
import { HeaderNav, SubscreenBar } from './components/HeaderNav';
import { HomeScreen } from './components/HomeScreen';
import { MetasScreen } from './components/MetasScreen';
import {
  CameraModal,
  ConfirmModal,
  LabelModal,
  PhotoLightboxModal,
  ToastContainer,
} from './components/Modals';
import { RackScreen } from './components/RackScreen';
import { HOURLY_GOALS, SECTORS_BY_AREA, STORAGE_KEY } from './data/popContent';
import type {
  AreaType,
  BlitzItem,
  ConsultaSubTab,
  FilterStatus,
  PersistedState,
  ScreenId,
  ToastMessage,
} from './types/blitz';
import {
  computeKpis,
  filterBlitzItems,
  formatDateBR,
  formatDaysShort,
  generateCsvContent,
  generateExpiryIcsContent,
  generateRoutineIcsContent,
  generateWhatsAppSummary,
  getCurrentHourlyGoal,
  getDaysRemaining,
  getTodayISO,
  getTodayScheduleInfo,
  validateBackupPayload,
} from './utils/blitzLogic';
import {
  compressImageFile,
  copyTextToClipboard,
  playBeep,
  sendBrowserNotification,
  triggerFileDownload,
} from './utils/mediaAndBrowser';

function loadInitialPersistedState(): PersistedState {
  const todayISO = getTodayISO();
  const fallback: PersistedState = {
    items: [],
    settings: { alertDays: 2 },
    dailyChecklist: { date: todayISO, done: [] },
    hourlyDone: { date: todayISO, done: [] },
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const items = Array.isArray(parsed.items)
      ? parsed.items.filter((i) => !i.isDemo)
      : [];
    const alertDays =
      parsed.settings && typeof parsed.settings.alertDays === 'number'
        ? parsed.settings.alertDays
        : 2;
    const dailyChecklist =
      parsed.dailyChecklist &&
      parsed.dailyChecklist.date === todayISO &&
      Array.isArray(parsed.dailyChecklist.done)
        ? parsed.dailyChecklist
        : { date: todayISO, done: [] };
    const hourlyDone =
      parsed.hourlyDone &&
      parsed.hourlyDone.date === todayISO &&
      Array.isArray(parsed.hourlyDone.done)
        ? parsed.hourlyDone
        : { date: todayISO, done: [] };

    return {
      items,
      settings: { alertDays },
      dailyChecklist,
      hourlyDone,
    };
  } catch {
    return fallback;
  }
}

function createEmptyForm(area: AreaType = 'Mercearia', sector?: string): ColetaFormValues {
  const schedule = getTodayScheduleInfo();
  const defaultSector =
    sector ||
    (area === 'Mercearia' ? schedule.merceariaSector : schedule.pereciveisSector) ||
    SECTORS_BY_AREA[area][0];

  return {
    editId: '',
    name: '',
    area,
    sector: SECTORS_BY_AREA[area].includes(defaultSector)
      ? defaultSector
      : SECTORS_BY_AREA[area][0],
    expiryDate: '',
    qtyLoja: 1,
    qtyDeposito: 0,
    responsible: '',
    price: '',
    photo: '',
    photoMeta: '',
  };
}

function getNotifPermissionState(): 'supported-default' | 'granted' | 'denied' | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  return 'supported-default';
}

export default function App() {
  const [persisted, setPersisted] = useState<PersistedState>(() => loadInitialPersistedState());
  const [activeTab, setActiveTab] = useState<ScreenId>('inicio');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('todos');
  const [filterArea, setFilterArea] = useState<'todas' | AreaType>('todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [consultaSubTab, setConsultaSubTab] = useState<ConsultaSubTab>('troca');
  const [consultaQuery, setConsultaQuery] = useState('');
  const [form, setForm] = useState<ColetaFormValues>(() => createEmptyForm('Mercearia'));

  // Modals & Toasts
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<{
    src: string;
    title: string;
    caption: string;
  } | null>(null);
  const [labelItem, setLabelItem] = useState<BlitzItem | null>(null);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [notifPermission, setNotifPermission] = useState<
    'supported-default' | 'granted' | 'denied' | 'unsupported'
  >(() => getNotifPermissionState());

  const nativeCameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback(
    (message: string, type: ToastMessage['type'] = 'info', photoSrc?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, type, photoSrc }]);
      window.setTimeout(
        () => {
          setToasts((prev) => prev.filter((t) => t.id !== id));
        },
        photoSrc ? 4800 : 3400
      );
    },
    []
  );

  // Sync persisted state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      showToast(
        'Memória local cheia para fotos antigas. Exporte o Backup/CSV ou remova itens já retirados.',
        'warning'
      );
    }
  }, [persisted, showToast]);

  const alertDays = persisted.settings.alertDays;

  const kpis = useMemo(
    () => computeKpis(persisted.items, alertDays),
    [persisted.items, alertDays]
  );

  const recentItems = useMemo(
    () =>
      persisted.items
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 3),
    [persisted.items]
  );

  const filteredRackItems = useMemo(
    () =>
      filterBlitzItems(persisted.items, {
        filterStatus,
        filterArea,
        searchQuery,
        alertDays,
      }),
    [persisted.items, filterStatus, filterArea, searchQuery, alertDays]
  );

  const todayHeaderLabel = useMemo(() => {
    const info = getTodayScheduleInfo();
    const todayBR = formatDateBR(getTodayISO());
    return info.todayObj ? `${info.todayObj.dayName} · ${todayBR}` : `Domingo · ${todayBR}`;
  }, []);

  const switchTab = useCallback((tab: ScreenId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // --- Handlers ---
  const handleSelectTodaySector = (area: AreaType) => {
    const info = getTodayScheduleInfo();
    const sector = area === 'Mercearia' ? info.merceariaSector : info.pereciveisSector;
    setForm((prev) => ({
      ...prev,
      area,
      sector: SECTORS_BY_AREA[area].includes(sector) ? sector : SECTORS_BY_AREA[area][0],
    }));
    switchTab('coleta');
    showToast(`Setor de hoje selecionado: ${sector}`, 'info');
  };

  const handleChangeArea = (area: AreaType) => {
    setForm((prev) => ({
      ...prev,
      area,
      sector: SECTORS_BY_AREA[area][0],
    }));
  };

  const handleSelectPhotoFile = async (file: File) => {
    try {
      const result = await compressImageFile(file);
      setCameraModalOpen(false);
      setForm((prev) => ({
        ...prev,
        photo: result.dataUrl,
        photoMeta: `Foto anexada (${result.width}×${result.height}px · ~${result.kb} KB). Agora informe validade e quantidade.`,
      }));
      playBeep(1040, 110);
      showToast('Foto anexada! Informe a validade e a quantidade.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao processar foto.', 'error');
    }
  };

  const handleLiveCapture = (result: {
    dataUrl: string;
    width: number;
    height: number;
    kb: number;
  }) => {
    setCameraModalOpen(false);
    setForm((prev) => ({
      ...prev,
      photo: result.dataUrl,
      photoMeta: `Foto tirada pela câmera (${result.width}×${result.height}px · ~${result.kb} KB). Informe validade e quantidade.`,
    }));
    playBeep(1040, 110);
    showToast('Foto capturada! Informe a validade e a quantidade.', 'success');
  };

  const handleSubmitColeta = (e: React.FormEvent) => {
    e.preventDefault();
    const rawName = form.name.trim();
    const qtyLoja = Math.max(0, form.qtyLoja);
    const qtyDeposito = Math.max(0, form.qtyDeposito);
    const qtyTotal = qtyLoja + qtyDeposito;
    const price: number | '' =
      form.price.trim() !== '' && !Number.isNaN(parseFloat(form.price))
        ? parseFloat(form.price)
        : '';

    if (!form.photo && !rawName) {
      showToast('Tire/anexe a foto do produto ou digite o nome para enviar.', 'error');
      return;
    }
    if (!form.expiryDate || qtyTotal <= 0) {
      showToast('Informe a data de vencimento e uma quantidade maior que zero.', 'error');
      return;
    }

    const shortSector = form.sector.split('/')[0].trim();
    const name = rawName || `Produto fotografado (${shortSector} · ${formatDateBR(form.expiryDate)})`;

    if (form.editId) {
      setPersisted((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === form.editId
            ? {
                ...item,
                name,
                area: form.area,
                sector: form.sector,
                qtyLoja,
                qtyDeposito,
                qtyTotal,
                expiryDate: form.expiryDate,
                responsible: form.responsible.trim(),
                price,
                photo: form.photo,
                isDemo: false,
              }
            : item
        ),
      }));
      setForm(createEmptyForm('Mercearia'));
      showToast('Produto atualizado com sucesso!', 'success');
      return;
    }

    const newItem: BlitzItem = {
      id: `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name,
      area: form.area,
      sector: form.sector,
      qtyLoja,
      qtyDeposito,
      qtyTotal,
      expiryDate: form.expiryDate,
      responsible: form.responsible.trim(),
      price,
      photo: form.photo,
      status: 'ativo',
      isDemo: false,
      createdAt: new Date().toISOString(),
    };

    setPersisted((prev) => ({
      ...prev,
      items: [newItem, ...prev.items],
    }));
    setForm(createEmptyForm('Mercearia'));
    playBeep(1040, 130);

    const days = getDaysRemaining(newItem.expiryDate);
    if (days <= alertDays) {
      showToast(
        `ALERTA (${formatDaysShort(days)}): ${name} (${qtyTotal} un.)`,
        'error',
        newItem.photo || undefined
      );
      sendBrowserNotification(
        'Produto em Alerta Coletado',
        `${name} (${qtyTotal} un.) — ${formatDaysShort(days)}`,
        newItem.photo || undefined
      );
    } else {
      showToast('Coleta enviada na Blitz de Validade!', 'success', newItem.photo || undefined);
    }
  };

  const handleRetirar = (id: string) => {
    const target = persisted.items.find((i) => i.id === id);
    if (!target) return;
    setPersisted((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.id === id ? { ...i, status: 'retirado' } : i)),
    }));
    showToast(`"${target.name}" marcado como retirado do rack/área de venda.`, 'success');
  };

  const handleReativar = (id: string) => {
    const target = persisted.items.find((i) => i.id === id);
    if (!target) return;
    setPersisted((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.id === id ? { ...i, status: 'ativo' } : i)),
    }));
    showToast(`"${target.name}" voltou para monitoramento ativo.`, 'info');
  };

  const handleRebaixa = (id: string) => {
    const target = persisted.items.find((i) => i.id === id);
    if (!target) return;
    setPersisted((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.id === id ? { ...i, status: 'rebaixa' } : i)),
    }));
    showToast(`"${target.name}" marcado para Rebaixa no Portal BH.`, 'info');
  };

  const handleEditItem = (item: BlitzItem) => {
    setForm({
      editId: item.id,
      name: item.name,
      area: item.area,
      sector: item.sector,
      expiryDate: item.expiryDate,
      qtyLoja: item.qtyLoja,
      qtyDeposito: item.qtyDeposito,
      responsible: item.responsible || '',
      price: item.price !== '' && item.price !== undefined ? String(item.price) : '',
      photo: item.photo || '',
      photoMeta: item.photo ? 'Foto carregada do registro.' : '',
    });
    switchTab('coleta');
  };

  const handleDeleteItem = (item: BlitzItem) => {
    setConfirmState({
      title: 'Excluir produto?',
      message: `Deseja remover "${item.name}" (venc. ${formatDateBR(item.expiryDate)}) da lista da Blitz?`,
      onConfirm: () => {
        setPersisted((prev) => ({
          ...prev,
          items: prev.items.filter((i) => i.id !== item.id),
        }));
        showToast('Produto excluído da lista.', 'info');
      },
    });
  };

  const handleViewItemPhoto = (item: BlitzItem) => {
    if (!item.photo) return;
    setLightboxPhoto({
      src: item.photo,
      title: item.name,
      caption: `Vencimento: ${formatDateBR(item.expiryDate)} · Quantidade: ${item.qtyTotal} un. (Loja: ${item.qtyLoja} / Depósito: ${item.qtyDeposito}) · ${item.sector}`,
    });
  };

  const handleExportCsv = () => {
    if (persisted.items.length === 0) {
      showToast('Nenhum produto coletado para exportar.', 'warning');
      return;
    }
    const csv = generateCsvContent(persisted.items);
    triggerFileDownload(
      csv,
      `planilha_blitz_validade_IT007_${getTodayISO()}.csv`,
      'text/csv;charset=utf-8;'
    );
    showToast('Planilha CSV exportada no padrão Excel!', 'success');
  };

  const handleExportExpiryIcs = () => {
    const activeItems = persisted.items.filter((i) => i.status !== 'retirado');
    if (activeItems.length === 0) {
      showToast('Nenhum produto ativo para gerar lembretes.', 'warning');
      return;
    }
    const ics = generateExpiryIcsContent(persisted.items, alertDays);
    triggerFileDownload(
      ics,
      `lembretes_blitz_validade_${getTodayISO()}.ics`,
      'text/calendar;charset=utf-8'
    );
    showToast(
      `Arquivo .ics gerado com ${activeItems.length} lembretes (${alertDays}d antes)!`,
      'success'
    );
  };

  const handleExportRoutineIcs = () => {
    const ics = generateRoutineIcsContent();
    triggerFileDownload(ics, 'rotina_diaria_APP_BH.ics', 'text/calendar;charset=utf-8');
    showToast('Alarmes diários (Seg–Sáb) baixados! Abra o arquivo .ics no celular.', 'success');
  };

  const handleCopyWhatsApp = async () => {
    const summary = generateWhatsAppSummary(persisted.items, alertDays);
    const ok = await copyTextToClipboard(summary);
    if (ok) {
      showToast('Resumo copiado! Cole no WhatsApp da loja.', 'success');
    } else {
      showToast('Não foi possível copiar automaticamente.', 'warning');
    }
  };

  const handleExportBackup = () => {
    const payload = {
      app: 'Blitz de Validade IT-0007',
      exportedAt: new Date().toISOString(),
      settings: persisted.settings,
      items: persisted.items,
    };
    triggerFileDownload(
      JSON.stringify(payload, null, 2),
      `backup_blitz_validade_${getTodayISO()}.json`,
      'application/json'
    );
    showToast(`Backup salvo com ${persisted.items.length} itens (incluindo fotos)!`, 'success');
  };

  const handleImportBackup = (file: File) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || ''));
        const validated = validateBackupPayload(parsed);
        if (!validated) {
          showToast('Arquivo de backup inválido.', 'error');
          return;
        }
        setPersisted((prev) => ({
          ...prev,
          items: validated.items,
          settings: {
            alertDays: validated.alertDays ?? prev.settings.alertDays,
          },
        }));
        showToast(`Backup restaurado com ${validated.items.length} produtos!`, 'success');
      } catch {
        showToast('Erro ao ler o arquivo de backup JSON.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleClearDemo = () => {
    setConfirmState({
      title: 'Limpar produtos de exemplo?',
      message:
        'Isso removerá apenas os itens marcados como "Exemplo", mantendo todas as suas coletas reais.',
      onConfirm: () => {
        setPersisted((prev) => ({
          ...prev,
          items: prev.items.filter((i) => !i.isDemo),
        }));
        showToast('Itens de exemplo removidos. Pronto para usar na loja!', 'success');
      },
    });
  };

  const handleToggleHourlyGoal = (id: string) => {
    const todayISO = getTodayISO();
    const currentSet = new Set(
      persisted.hourlyDone.date === todayISO ? persisted.hourlyDone.done : []
    );
    const willCheck = !currentSet.has(id);
    if (willCheck) currentSet.add(id);
    else currentSet.delete(id);

    setPersisted((prev) => ({
      ...prev,
      hourlyDone: { date: todayISO, done: Array.from(currentSet) },
    }));

    if (willCheck) {
      playBeep(960, 100);
      showToast('Meta do horário concluída!', 'success');
    }
  };

  const handleTriggerDueAlerts = (forceToast = true) => {
    if (kpis.urgentItems.length > 0) {
      const first = kpis.urgentItems[0];
      const firstWithPhoto = kpis.urgentItems.find((i) => i.photo) || first;
      const msg =
        kpis.urgentItems.length === 1
          ? `${first.name} — ${formatDaysShort(getDaysRemaining(first.expiryDate))} (${first.qtyTotal} un.)`
          : `${kpis.urgentItems.length} produtos em alerta! Próximo: ${first.name} (${formatDaysShort(getDaysRemaining(first.expiryDate))})`;
      sendBrowserNotification(
        'Blitz de Validade — Alerta de Vencimento',
        msg,
        firstWithPhoto.photo || undefined
      );
      if (forceToast) {
        playBeep(740, 180);
        showToast(`Alerta: ${msg}`, 'error', firstWithPhoto.photo || undefined);
      }
    } else if (forceToast) {
      playBeep(880, 120);
      showToast(`Nenhum produto vencendo nos próximos ${alertDays} dias.`, 'success');
    }
  };

  const handleEnableNotifications = () => {
    if (!('Notification' in window)) {
      showToast(
        'Use o botão "Baixar Lembretes (.ics)" para alertas no calendário do celular.',
        'warning'
      );
      return;
    }
    Notification.requestPermission()
      .then((perm) => {
        setNotifPermission(getNotifPermissionState());
        if (perm === 'granted') {
          playBeep(980, 160);
          showToast('Notificações ativadas com sucesso!', 'success');
          handleTriggerDueAlerts(true);
        } else {
          showToast(
            'Permissão não concedida. Use "Baixar Lembretes (.ics)" para alertas no celular.',
            'warning'
          );
        }
      })
      .catch(() => {
        showToast('Ative abrindo direto no navegador ou use Lembretes (.ics).', 'warning');
      });
  };

  const handleRemindCurrentGoal = () => {
    const info = getCurrentHourlyGoal();
    const msg = `${info.goal.label}: ${info.goal.title}`;
    playBeep(880, 150);
    showToast(msg, 'info');
    sendBrowserNotification('Meta Atual — APP BH', `${msg} — ${info.goal.desc}`);
  };

  const hourlyDoneIds =
    persisted.hourlyDone.date === getTodayISO() ? persisted.hourlyDone.done : [];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-20 sm:pb-10">
      <HeaderNav
        activeTab={activeTab}
        todayHeaderLabel={todayHeaderLabel}
        activeItemsCount={kpis.activeCount}
        urgentCount={kpis.urgentCount}
        hourlyDoneCount={hourlyDoneIds.length}
        hourlyTotalCount={HOURLY_GOALS.length}
        onSwitchTab={switchTab}
        onExportCsv={handleExportCsv}
      />

      <main className="max-w-6xl mx-auto px-4 pt-4 space-y-4">
        <SubscreenBar activeTab={activeTab} onBackHome={() => switchTab('inicio')} />

        {activeTab === 'inicio' && (
          <HomeScreen
            alertDays={alertDays}
            selectedArea={form.area}
            collectedTodayCount={kpis.collectedTodayCount}
            urgentItems={kpis.urgentItems}
            hourlyDoneCount={hourlyDoneIds.length}
            onSelectTodaySector={handleSelectTodaySector}
            onSwitchTab={switchTab}
            onCopyWhatsApp={handleCopyWhatsApp}
            onExportIcs={handleExportExpiryIcs}
            onViewPhoto={handleViewItemPhoto}
            onRetirar={handleRetirar}
          />
        )}

        {activeTab === 'coleta' && (
          <ColetaScreen
            form={form}
            alertDays={alertDays}
            recentItems={recentItems}
            onChangeForm={(patch) => setForm((prev) => ({ ...prev, ...patch }))}
            onChangeArea={handleChangeArea}
            onOpenLiveCamera={() => setCameraModalOpen(true)}
            onSelectPhotoFile={handleSelectPhotoFile}
            onRemovePhoto={() => {
              setForm((prev) => ({ ...prev, photo: '', photoMeta: '' }));
              showToast('Foto removida.', 'info');
            }}
            onPreviewPhoto={() => {
              if (form.photo) {
                setLightboxPhoto({
                  src: form.photo,
                  title: form.name.trim() || 'Pré-visualização da Foto',
                  caption: 'Foto anexada para esta coleta.',
                });
              }
            }}
            onSubmit={handleSubmitColeta}
            onResetForm={() => setForm(createEmptyForm('Mercearia'))}
            onViewAllItems={() => switchTab('lista')}
            onViewItemPhoto={handleViewItemPhoto}
            onRetirar={handleRetirar}
            onReativar={handleReativar}
            onRebaixa={handleRebaixa}
            onOpenLabel={setLabelItem}
            onEditItem={handleEditItem}
            onDeleteItem={handleDeleteItem}
            nativeCameraInputRef={nativeCameraInputRef}
            galleryInputRef={galleryInputRef}
          />
        )}

        {activeTab === 'lista' && (
          <RackScreen
            items={filteredRackItems}
            kpis={kpis}
            alertDays={alertDays}
            filterStatus={filterStatus}
            filterArea={filterArea}
            searchQuery={searchQuery}
            hasDemoItems={persisted.items.some((i) => i.isDemo)}
            onChangeFilterStatus={setFilterStatus}
            onChangeFilterArea={setFilterArea}
            onChangeSearch={setSearchQuery}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onClearDemo={handleClearDemo}
            onViewPhoto={handleViewItemPhoto}
            onRetirar={handleRetirar}
            onReativar={handleReativar}
            onRebaixa={handleRebaixa}
            onOpenLabel={setLabelItem}
            onEdit={handleEditItem}
            onDelete={handleDeleteItem}
          />
        )}

        {activeTab === 'alertas' && (
          <AlertasScreen
            alertDays={alertDays}
            notifPermission={notifPermission}
            urgentItems={kpis.urgentItems}
            onChangeAlertDays={(days) => {
              setPersisted((prev) => ({ ...prev, settings: { alertDays: days } }));
              showToast(`Alerta ajustado para ${days} dia(s) antes do vencimento.`, 'info');
            }}
            onEnableNotifications={handleEnableNotifications}
            onTestAlert={() => handleTriggerDueAlerts(true)}
            onDownloadIcs={handleExportExpiryIcs}
            onViewPhoto={handleViewItemPhoto}
            onRetirar={handleRetirar}
            onReativar={handleReativar}
            onRebaixa={handleRebaixa}
            onOpenLabel={setLabelItem}
            onEdit={handleEditItem}
            onDelete={handleDeleteItem}
          />
        )}

        {activeTab === 'metas' && (
          <MetasScreen
            hourlyDoneIds={hourlyDoneIds}
            onToggleHourlyGoal={handleToggleHourlyGoal}
            onExportRoutineIcs={handleExportRoutineIcs}
            onRemindCurrentGoal={handleRemindCurrentGoal}
          />
        )}

        {activeTab === 'consulta' && (
          <ConsultaScreen
            subTab={consultaSubTab}
            query={consultaQuery}
            onChangeSubTab={setConsultaSubTab}
            onChangeQuery={setConsultaQuery}
          />
        )}

        {activeTab === 'cronograma' && <CronogramaScreen />}

        {activeTab === 'ajuda' && <AjudaScreen />}
      </main>

      {/* Modals & Toasts */}
      <CameraModal
        open={cameraModalOpen}
        onClose={() => setCameraModalOpen(false)}
        onCapture={handleLiveCapture}
        onOpenGallery={() => galleryInputRef.current?.click()}
        onTriggerNativeCamera={() => {
          setCameraModalOpen(false);
          nativeCameraInputRef.current?.click();
        }}
      />

      <PhotoLightboxModal photo={lightboxPhoto} onClose={() => setLightboxPhoto(null)} />
      <LabelModal item={labelItem} onClose={() => setLabelItem(null)} />
      <ConfirmModal confirmState={confirmState} onClose={() => setConfirmState(null)} />
      <ToastContainer toasts={toasts} />
    </div>
  );
}
