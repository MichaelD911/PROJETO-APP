export type AreaType = 'Mercearia' | 'Perecíveis';

export type ItemStatus = 'ativo' | 'rebaixa' | 'retirado';

export type ScreenId =
  | 'inicio'
  | 'coleta'
  | 'metas'
  | 'lista'
  | 'alertas'
  | 'consulta'
  | 'cronograma'
  | 'ajuda';

export type FilterStatus = 'todos' | 'alerta2d' | 'auditoria' | 'rebaixa' | 'retirado';

export type ConsultaSubTab = 'troca' | 'codigos' | 'bebidas' | 'sortimentos';

export interface BlitzItem {
  id: string;
  name: string;
  area: AreaType;
  sector: string;
  qtyLoja: number;
  qtyDeposito: number;
  qtyTotal: number;
  expiryDate: string; // YYYY-MM-DD
  responsible: string;
  price: number | '';
  photo: string;
  status: ItemStatus;
  isDemo?: boolean;
  createdAt: string; // ISO string
}

export interface DailyChecklistState {
  date: string;
  done: string[];
}

export interface AppSettings {
  alertDays: number;
}

export interface PersistedState {
  items: BlitzItem[];
  settings: AppSettings;
  dailyChecklist: DailyChecklistState;
  hourlyDone: DailyChecklistState;
}

export interface WeeklyScheduleDay {
  dayIndex: number;
  dayName: string;
  mercearia: string;
  pereciveis: string;
}

export interface HourlyGoal {
  id: string;
  startH: number;
  startM: number;
  endH: number;
  endM: number;
  label: string;
  title: string;
  desc: string;
}

export interface DaySpecialAlert {
  badge: string;
  title: string;
  body: string;
}

export interface PopDecision {
  key: string;
  chipLabel: string;
  tone: 'blue' | 'red' | 'amber' | 'emerald';
  title: string;
  body: string;
  ref: string;
}

export interface PopGuide {
  id: string;
  tag: string;
  tagColor: string;
  title: string;
  keywords: string;
  bullets: string[];
}

export interface SortimentoSetor {
  setor: string;
  codigos: string;
  meta: string;
}

export type FornecedorPair = [string, string]; // [codigo, nome]
export type BebidaTrocaTuple = [string, string, string, string]; // [codForn, nomeForn, codProd, descProd]

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  photoSrc?: string;
}
