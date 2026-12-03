import {
  DAY_SPECIAL_ALERTS,
  HOURLY_GOALS,
  POP_GUIDES,
  SECTORS_BY_AREA,
  SORTIMENTOS_SETORES,
  WEEKLY_SCHEDULE,
} from '../data/popContent';
import {
  BEBIDAS_TROCA,
  CODIGOS_FORNECEDOR,
  FORNECEDORES_TROCA,
} from '../data/lookupTables';
import type {
  AreaType,
  BebidaTrocaTuple,
  BlitzItem,
  DaySpecialAlert,
  FilterStatus,
  FornecedorPair,
  HourlyGoal,
  PopGuide,
  SortimentoSetor,
  WeeklyScheduleDay,
} from '../types/blitz';

export function formatLocalDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getTodayISO(now: Date = new Date()): string {
  return formatLocalDateISO(now);
}

export function addDaysISO(days: number, now: Date = new Date()): string {
  const d = new Date(now.getTime());
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return formatLocalDateISO(d);
}

export function getDaysRemaining(expiryISO: string, todayISO: string = getTodayISO()): number {
  if (!expiryISO) return 999;
  const today = new Date(`${todayISO}T00:00:00`);
  const exp = new Date(`${expiryISO}T00:00:00`);
  if (Number.isNaN(today.getTime()) || Number.isNaN(exp.getTime())) return 999;
  return Math.round((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatDateBR(iso: string): string {
  if (!iso) return '--/--/----';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatCurrency(val: number | '' | null | undefined): string {
  if (val === '' || val === null || val === undefined || Number.isNaN(Number(val))) {
    return '-';
  }
  return Number(val).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatDaysShort(days: number): string {
  if (days < 0) return `Vencido há ${Math.abs(days)}d`;
  if (days === 0) return 'Vence HOJE';
  if (days === 1) return 'Falta 1 dia';
  return `Faltam ${days} dias`;
}

export function getShiftGreeting(hour: number): string {
  if (hour < 12) return 'Bom dia, APP';
  if (hour < 18) return 'Boa tarde, APP';
  return 'Boa noite, APP';
}

export interface TodayScheduleInfo {
  todayIdx: number;
  todayObj: WeeklyScheduleDay | undefined;
  merceariaSector: string;
  pereciveisSector: string;
  specialAlert: DaySpecialAlert;
}

export function getTodayScheduleInfo(dayIndex: number = new Date().getDay()): TodayScheduleInfo {
  const todayObj = WEEKLY_SCHEDULE.find((s) => s.dayIndex === dayIndex);
  const merceariaMap: Record<number, string> = {
    1: 'Limpeza / Pet e Bazar / Perfumaria',
    2: 'Light e Diet / Bomboniere',
    3: 'Biscoito / Conservas',
    4: 'Matinais / Farináceos (Paredão)',
    5: 'Bebidas / Massas',
  };
  const pereciveisMap: Record<number, string> = {
    1: 'Laticínios / Câmaras Resf / Sorvetes',
    2: 'Insumo Padaria / Peixaria Congelado / FLV',
    3: 'Queijos Especiais / Balcão Porcionado',
    4: 'Embutidos e Presuntaria / Cortes Cong. / Pão de Forma',
  };

  return {
    todayIdx: dayIndex,
    todayObj,
    merceariaSector: merceariaMap[dayIndex] || SECTORS_BY_AREA.Mercearia[0],
    pereciveisSector: pereciveisMap[dayIndex] || SECTORS_BY_AREA['Perecíveis'][0],
    specialAlert: DAY_SPECIAL_ALERTS[dayIndex] || DAY_SPECIAL_ALERTS[0],
  };
}

export interface CurrentHourlyGoalResult {
  goal: HourlyGoal;
  status: 'now' | 'next' | 'after';
}

export function getCurrentHourlyGoal(now: Date = new Date()): CurrentHourlyGoalResult {
  const mins = now.getHours() * 60 + now.getMinutes();
  for (const g of HOURLY_GOALS) {
    const s = g.startH * 60 + g.startM;
    const e = g.endH * 60 + g.endM;
    if (mins >= s && mins < e) return { goal: g, status: 'now' };
  }
  for (const g of HOURLY_GOALS) {
    const s = g.startH * 60 + g.startM;
    if (mins < s) return { goal: g, status: 'next' };
  }
  return { goal: HOURLY_GOALS[HOURLY_GOALS.length - 1], status: 'after' };
}

export interface ExpiryFeedback {
  tone: 'danger' | 'warning' | 'caution' | 'ok' | 'neutral';
  message: string;
}

export function getExpiryFeedback(
  expiryISO: string,
  area: AreaType,
  alertDays: number,
  todayISO: string = getTodayISO()
): ExpiryFeedback | null {
  if (!expiryISO) return null;
  const days = getDaysRemaining(expiryISO, todayISO);
  const limit = area === 'Perecíveis' ? 30 : 45;

  if (days < 0) {
    return {
      tone: 'danger',
      message: `VENCIDO há ${Math.abs(days)} dia(s)! Retirar imediatamente (lançar como Impróprio).`,
    };
  }
  if (days <= alertDays) {
    return {
      tone: 'danger',
      message: `ALERTA CRÍTICO: vence em ${days === 0 ? 'HOJE' : `${days} dia(s)`}! Retirar do rack/área de venda.`,
    };
  }
  if (days <= 15) {
    return {
      tone: 'warning',
      message: `Faltam ${days} dias — Entra na Auditoria de Sábado (≤15d) e Rebaixa Portal BH (≤20d).`,
    };
  }
  if (days <= 20) {
    return {
      tone: 'caution',
      message: `Faltam ${days} dias — Elegível para Rebaixa no Portal BH (≤20d).`,
    };
  }
  if (days <= limit) {
    return {
      tone: 'ok',
      message: `Faltam ${days} dias — Dentro do critério da Blitz (${area} ≤ ${limit}d).`,
    };
  }
  return {
    tone: 'neutral',
    message: `Faltam ${days} dias — Acima do prazo padrão da Blitz (${limit}d para ${area}), mas pode enviar se desejar.`,
  };
}

export interface StatusDescriptor {
  label: string;
  tone: 'retirado' | 'expired' | 'urgent' | 'rebaixa-active' | 'auditoria' | 'rebaixa-eligible' | 'ok';
}

export function getItemStatusDescriptor(
  item: BlitzItem,
  alertDays: number,
  todayISO: string = getTodayISO()
): StatusDescriptor {
  if (item.status === 'retirado') {
    return { label: 'Retirado', tone: 'retirado' };
  }
  const days = getDaysRemaining(item.expiryDate, todayISO);
  if (days < 0) {
    return { label: `Vencido (${Math.abs(days)}d)`, tone: 'expired' };
  }
  if (days <= alertDays) {
    return { label: formatDaysShort(days), tone: 'urgent' };
  }
  if (item.status === 'rebaixa') {
    return { label: `Em Rebaixa (${days}d)`, tone: 'rebaixa-active' };
  }
  if (days <= 15) {
    return { label: `Auditoria (${days}d)`, tone: 'auditoria' };
  }
  if (days <= 20) {
    return { label: `Rebaixa (${days}d)`, tone: 'rebaixa-eligible' };
  }
  return { label: `${days} dias`, tone: 'ok' };
}

export interface BlitzKpis {
  activeCount: number;
  urgentCount: number;
  rebaixaCount: number;
  auditoriaCount: number;
  totalUnits: number;
  collectedTodayCount: number;
  urgentItems: BlitzItem[];
}

export function computeKpis(
  items: BlitzItem[],
  alertDays: number,
  todayISO: string = getTodayISO()
): BlitzKpis {
  const activeItems = items.filter((i) => i.status !== 'retirado');
  const urgentItems = activeItems
    .filter((i) => getDaysRemaining(i.expiryDate, todayISO) <= alertDays)
    .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
  const rebaixaCount = activeItems.filter((i) => getDaysRemaining(i.expiryDate, todayISO) <= 20).length;
  const auditoriaCount = activeItems.filter((i) => getDaysRemaining(i.expiryDate, todayISO) <= 15).length;
  const totalUnits = activeItems.reduce((sum, i) => sum + (Number(i.qtyTotal) || 0), 0);
  const collectedTodayCount = items.filter((i) => !i.isDemo && (i.createdAt || '').startsWith(todayISO)).length;

  return {
    activeCount: activeItems.length,
    urgentCount: urgentItems.length,
    rebaixaCount,
    auditoriaCount,
    totalUnits,
    collectedTodayCount,
    urgentItems,
  };
}

export function filterBlitzItems(
  items: BlitzItem[],
  options: {
    filterStatus: FilterStatus;
    filterArea: 'todas' | AreaType;
    searchQuery: string;
    alertDays: number;
    todayISO?: string;
  }
): BlitzItem[] {
  const todayISO = options.todayISO || getTodayISO();
  const q = options.searchQuery.trim().toLowerCase();

  return items
    .filter((item) => {
      const days = getDaysRemaining(item.expiryDate, todayISO);
      if (options.filterArea !== 'todas' && item.area !== options.filterArea) return false;
      if (q) {
        const hay = `${item.name} ${item.sector} ${item.responsible || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (options.filterStatus === 'retirado') return item.status === 'retirado';
      if (item.status === 'retirado') return false;
      if (options.filterStatus === 'alerta2d') return days <= options.alertDays;
      if (options.filterStatus === 'auditoria') return days <= 15;
      if (options.filterStatus === 'rebaixa') return days <= 20 || item.status === 'rebaixa';
      return true;
    })
    .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
}

export function searchFornecedoresTroca(query: string): FornecedorPair[] {
  const q = query.trim().toLowerCase();
  if (!q) return FORNECEDORES_TROCA;
  return FORNECEDORES_TROCA.filter(([cod, nome]) => cod.toLowerCase().includes(q) || nome.toLowerCase().includes(q));
}

export function searchCodigosFornecedor(query: string): FornecedorPair[] {
  const q = query.trim().toLowerCase();
  if (!q) return CODIGOS_FORNECEDOR;
  return CODIGOS_FORNECEDOR.filter(([cod, nome]) => cod.toLowerCase().includes(q) || nome.toLowerCase().includes(q));
}

export function searchBebidasTroca(query: string): BebidaTrocaTuple[] {
  const q = query.trim().toLowerCase();
  if (!q) return BEBIDAS_TROCA;
  return BEBIDAS_TROCA.filter(
    ([cf, fn, cp, desc]) =>
      cf.includes(q) || cp.includes(q) || fn.toLowerCase().includes(q) || desc.toLowerCase().includes(q)
  );
}

export function searchSortimentos(query: string): SortimentoSetor[] {
  const q = query.trim().toLowerCase();
  if (!q) return SORTIMENTOS_SETORES;
  return SORTIMENTOS_SETORES.filter(
    (s) => s.setor.toLowerCase().includes(q) || s.codigos.toLowerCase().includes(q)
  );
}

export function searchPopGuides(query: string): PopGuide[] {
  const q = query.trim().toLowerCase();
  if (!q) return POP_GUIDES;
  return POP_GUIDES.filter((g) => {
    const hay = `${g.title} ${g.tag} ${g.keywords} ${g.bullets.join(' ')}`.toLowerCase();
    return hay.includes(q);
  });
}

export function generateCsvContent(items: BlitzItem[], todayISO: string = getTodayISO()): string {
  const headers = [
    'DESCRICAO',
    'AREA',
    'SETOR',
    'QTD_LOJA',
    'QTD_DEPOSITO',
    'TOTAL',
    'DATA_VENCIMENTO',
    'DIAS_RESTANTES',
    'STATUS',
    'RESPONSAVEL',
    'VALOR_UNIT_RS',
    'POSSUI_FOTO',
  ];

  const rows = items
    .slice()
    .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate))
    .map((item) => {
      const days = getDaysRemaining(item.expiryDate, todayISO);
      const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      return [
        esc(item.name),
        esc(item.area),
        esc(item.sector),
        item.qtyLoja,
        item.qtyDeposito,
        item.qtyTotal,
        esc(formatDateBR(item.expiryDate)),
        days,
        esc(item.status.toUpperCase()),
        esc(item.responsible || ''),
        item.price !== '' && item.price !== undefined ? String(item.price).replace('.', ',') : '',
        item.photo ? 'SIM' : 'NAO',
      ].join(';');
    });

  return '\uFEFF' + [headers.join(';'), ...rows].join('\r\n');
}

export function generateExpiryIcsContent(
  items: BlitzItem[],
  alertDays: number,
  now: Date = new Date()
): string {
  const activeItems = items.filter((i) => i.status !== 'retirado');
  const nowStamp = `${now.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Supermercados BH APP//Blitz de Validade IT-0007//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  activeItems.forEach((item) => {
    const expDate = new Date(`${item.expiryDate}T08:00:00`);
    const alertDate = new Date(expDate.getTime());
    alertDate.setDate(alertDate.getDate() - alertDays);
    const y = alertDate.getFullYear();
    const m = String(alertDate.getMonth() + 1).padStart(2, '0');
    const d = String(alertDate.getDate()).padStart(2, '0');
    const dtStart = `${y}${m}${d}T080000`;
    const dtEnd = `${y}${m}${d}T083000`;
    const safeName = item.name.replace(/[,;\n]/g, ' ');
    const desc = `Blitz IT-0007 | Setor: ${item.sector} | Qtd: ${item.qtyTotal} (Loja: ${item.qtyLoja}, Dep: ${item.qtyDeposito}) | Vence em: ${formatDateBR(item.expiryDate)}`;

    lines.push(
      'BEGIN:VEVENT',
      `UID:blitz-${item.id}@bh-app`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `SUMMARY:Vencimento em ${alertDays}d: ${safeName} (${item.qtyTotal} un.)`,
      `DESCRIPTION:${desc}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT0M',
      'ACTION:DISPLAY',
      `DESCRIPTION:Retirar/Verificar ${safeName} - vence em ${formatDateBR(item.expiryDate)}`,
      'END:VALARM',
      'END:VEVENT'
    );
  });

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function generateRoutineIcsContent(now: Date = new Date()): string {
  const nowStamp = `${now.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`;
  const todayCompact = getTodayISO(now).replace(/-/g, '');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Supermercados BH APP//Metas Diarias//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  HOURLY_GOALS.forEach((g) => {
    const sh = String(g.startH).padStart(2, '0');
    const sm = String(g.startM).padStart(2, '0');
    const eh = String(g.endH).padStart(2, '0');
    const em = String(g.endM).padStart(2, '0');
    lines.push(
      'BEGIN:VEVENT',
      `UID:rotina-${g.id}@bh-app`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${todayCompact}T${sh}${sm}00`,
      `DTEND:${todayCompact}T${eh}${em}00`,
      'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR,SA',
      `SUMMARY:APP BH (${g.label}): ${g.title}`,
      `DESCRIPTION:${g.desc}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT5M',
      'ACTION:DISPLAY',
      `DESCRIPTION:${g.title}`,
      'END:VALARM',
      'END:VEVENT'
    );
  });

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function generateWhatsAppSummary(
  items: BlitzItem[],
  alertDays: number,
  now: Date = new Date()
): string {
  const todayISO = getTodayISO(now);
  const active = items
    .filter((i) => i.status !== 'retirado')
    .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
  const urgent = active.filter((i) => getDaysRemaining(i.expiryDate, todayISO) <= alertDays);
  const rebaixa = active.filter((i) => {
    const d = getDaysRemaining(i.expiryDate, todayISO);
    return d > alertDays && d <= 20;
  });
  const info = getTodayScheduleInfo(now.getDay());
  const dayTitle = info.todayObj ? info.todayObj.dayName : 'Domingo';
  const totalUnits = active.reduce((s, i) => s + (Number(i.qtyTotal) || 0), 0);

  const lines: string[] = [
    `*BLITZ DE VALIDADE (IT-0007) — ${dayTitle} (${formatDateBR(todayISO)})*`,
    `Ativos no rack: *${active.length} itens* (${totalUnits} un.)`,
    '',
  ];

  if (urgent.length > 0) {
    lines.push(`*URGENTE — RETIRAR (≤ ${alertDays} dias):*`);
    urgent.forEach((i) => {
      lines.push(`• ${i.name} | Venc: ${formatDateBR(i.expiryDate)} | Qtd: ${i.qtyTotal} un. (${i.area})`);
    });
    lines.push('');
  } else {
    lines.push(`Sem itens vencendo nos próximos ${alertDays} dias.`, '');
  }

  if (rebaixa.length > 0) {
    lines.push('*REBAIXA PORTAL BH (≤ 20 dias):*');
    rebaixa.slice(0, 8).forEach((i) => {
      lines.push(`• ${i.name} | Venc: ${formatDateBR(i.expiryDate)} | Qtd: ${i.qtyTotal} un.`);
    });
  }

  return lines.join('\n');
}

export function validateBackupPayload(raw: unknown): { items: BlitzItem[]; alertDays?: number } | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.items)) return null;

  const validItems: BlitzItem[] = obj.items
    .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'))
    .map((entry, idx) => {
      const qtyLoja = Math.max(0, Number(entry.qtyLoja) || 0);
      const qtyDeposito = Math.max(0, Number(entry.qtyDeposito) || 0);
      const area: AreaType = entry.area === 'Perecíveis' ? 'Perecíveis' : 'Mercearia';
      const status =
        entry.status === 'retirado' || entry.status === 'rebaixa' ? entry.status : 'ativo';
      return {
        id: typeof entry.id === 'string' && entry.id ? entry.id : `restored-${Date.now()}-${idx}`,
        name: typeof entry.name === 'string' ? entry.name : 'Produto restaurado',
        area,
        sector: typeof entry.sector === 'string' ? entry.sector : SECTORS_BY_AREA[area][0],
        qtyLoja,
        qtyDeposito,
        qtyTotal: Math.max(qtyLoja + qtyDeposito, Number(entry.qtyTotal) || 0),
        expiryDate: typeof entry.expiryDate === 'string' ? entry.expiryDate : getTodayISO(),
        responsible: typeof entry.responsible === 'string' ? entry.responsible : '',
        price:
          typeof entry.price === 'number' && !Number.isNaN(entry.price)
            ? entry.price
            : '',
        photo: typeof entry.photo === 'string' ? entry.photo : '',
        status,
        isDemo: Boolean(entry.isDemo),
        createdAt: typeof entry.createdAt === 'string' ? entry.createdAt : new Date().toISOString(),
      };
    });

  let alertDays: number | undefined;
  if (obj.settings && typeof obj.settings === 'object') {
    const s = obj.settings as Record<string, unknown>;
    if (typeof s.alertDays === 'number' && s.alertDays >= 1 && s.alertDays <= 3) {
      alertDays = s.alertDays;
    }
  }

  return { items: validItems, alertDays };
}
