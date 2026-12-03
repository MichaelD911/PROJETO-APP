import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDaysISO,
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
  getExpiryFeedback,
  getTodayScheduleInfo,
  searchBebidasTroca,
  searchCodigosFornecedor,
  searchFornecedoresTroca,
  searchPopGuides,
  validateBackupPayload,
} from './blitzLogic';
import type { BlitzItem } from '../types/blitz';

const BASE_TODAY = '2026-12-03';
const BASE_DATE = new Date('2026-12-03T09:15:00');

function makeItem(overrides: Partial<BlitzItem>): BlitzItem {
  return {
    id: 'item-1',
    name: 'Leite Condensado Moça 395g',
    area: 'Mercearia',
    sector: 'Biscoito / Conservas',
    qtyLoja: 3,
    qtyDeposito: 2,
    qtyTotal: 5,
    expiryDate: '2026-12-05',
    responsible: 'Michael (APP)',
    price: 7.99,
    photo: '',
    status: 'ativo',
    createdAt: '2026-12-03T08:00:00.000Z',
    ...overrides,
  };
}

test('date math and formatting work deterministically', () => {
  assert.equal(formatDateBR('2026-12-05'), '05/12/2026');
  assert.equal(getDaysRemaining('2026-12-05', BASE_TODAY), 2);
  assert.equal(getDaysRemaining('2026-12-03', BASE_TODAY), 0);
  assert.equal(getDaysRemaining('2026-12-01', BASE_TODAY), -2);
  assert.equal(addDaysISO(7, BASE_DATE), '2026-12-10');
  assert.equal(formatDaysShort(-3), 'Vencido há 3d');
  assert.equal(formatDaysShort(0), 'Vence HOJE');
  assert.equal(formatDaysShort(1), 'Falta 1 dia');
  assert.equal(formatDaysShort(10), 'Faltam 10 dias');
});

test('POP-0002 expiry feedback classifies Mercearia <=45d vs Perecíveis <=30d accurately', () => {
  assert.equal(getExpiryFeedback('2026-12-01', 'Mercearia', 2, BASE_TODAY)?.tone, 'danger');
  assert.equal(getExpiryFeedback('2026-12-05', 'Mercearia', 2, BASE_TODAY)?.tone, 'danger');
  assert.equal(getExpiryFeedback('2026-12-15', 'Mercearia', 2, BASE_TODAY)?.tone, 'warning');
  assert.equal(getExpiryFeedback('2026-12-22', 'Mercearia', 2, BASE_TODAY)?.tone, 'caution');
  assert.equal(getExpiryFeedback('2027-01-10', 'Mercearia', 2, BASE_TODAY)?.tone, 'ok');
  // 38 days out is within Mercearia (45d) but above Perecíveis (30d)
  assert.equal(getExpiryFeedback('2027-01-10', 'Perecíveis', 2, BASE_TODAY)?.tone, 'neutral');
});

test('KPI computation and filtering enforce status and expiry rules', () => {
  const items: BlitzItem[] = [
    makeItem({ id: 'a', expiryDate: '2026-12-04', qtyTotal: 4 }), // 1d -> urgent + auditoria + rebaixa
    makeItem({ id: 'b', expiryDate: '2026-12-16', qtyTotal: 6, area: 'Perecíveis' }), // 13d -> auditoria + rebaixa
    makeItem({ id: 'c', expiryDate: '2026-12-21', qtyTotal: 2 }), // 18d -> rebaixa
    makeItem({ id: 'd', expiryDate: '2026-12-04', qtyTotal: 10, status: 'retirado' }), // retired -> excluded from active KPIs
  ];

  const kpis = computeKpis(items, 2, BASE_TODAY);
  assert.equal(kpis.activeCount, 3);
  assert.equal(kpis.urgentCount, 1);
  assert.equal(kpis.auditoriaCount, 2);
  assert.equal(kpis.rebaixaCount, 3);
  assert.equal(kpis.totalUnits, 12);
  assert.equal(kpis.collectedTodayCount, 4);

  const urgentFiltered = filterBlitzItems(items, {
    filterStatus: 'alerta2d',
    filterArea: 'todas',
    searchQuery: '',
    alertDays: 2,
    todayISO: BASE_TODAY,
  });
  assert.deepEqual(
    urgentFiltered.map((i) => i.id),
    ['a']
  );

  const retiredFiltered = filterBlitzItems(items, {
    filterStatus: 'retirado',
    filterArea: 'todas',
    searchQuery: '',
    alertDays: 2,
    todayISO: BASE_TODAY,
  });
  assert.deepEqual(
    retiredFiltered.map((i) => i.id),
    ['d']
  );
});

test('schedule and hourly goal detection pick the right slot', () => {
  const thuInfo = getTodayScheduleInfo(4);
  assert.equal(thuInfo.todayObj?.dayName, 'Quinta-feira');
  assert.match(thuInfo.merceariaSector, /Matinais/);

  const activeSlot = getCurrentHourlyGoal(new Date('2026-12-03T09:15:00'));
  assert.equal(activeSlot.status, 'now');
  assert.equal(activeSlot.goal.id, 'h_08_10');

  const beforeShift = getCurrentHourlyGoal(new Date('2026-12-03T06:00:00'));
  assert.equal(beforeShift.status, 'next');
  assert.equal(beforeShift.goal.id, 'h_07_08');
});

test('official lookup tables preserve full dataset counts and search accurately', () => {
  assert.equal(searchFornecedoresTroca('').length, 49);
  assert.equal(searchCodigosFornecedor('').length, 78);
  assert.equal(searchBebidasTroca('').length, 952);
  assert.ok(searchBebidasTroca('Heineken').length >= 10);
  assert.ok(searchFornecedoresTroca('12361').some(([, name]) => name.includes('COCA')));
  assert.ok(searchPopGuides('Ecolix').some((g) => g.id === 'ecolix_liquidos_guide'));
});

test('CSV, ICS, WhatsApp summary, and backup validation produce valid outputs', () => {
  const items = [makeItem({ id: 'x1', expiryDate: '2026-12-05', qtyTotal: 5 })];
  const csv = generateCsvContent(items, BASE_TODAY);
  assert.ok(csv.startsWith('\uFEFFDESCRICAO;AREA;SETOR'));
  assert.ok(csv.includes('Leite Condensado Moça 395g'));

  const ics = generateExpiryIcsContent(items, 2, BASE_DATE);
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('DTSTART:20261203T080000'));
  assert.ok(ics.includes('END:VCALENDAR'));

  const routineIcs = generateRoutineIcsContent(BASE_DATE);
  assert.ok(routineIcs.includes('RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR,SA'));

  const zap = generateWhatsAppSummary(items, 2, BASE_DATE);
  assert.ok(zap.includes('URGENTE'));
  assert.ok(zap.includes('Leite Condensado Moça 395g'));

  const parsed = validateBackupPayload({ settings: { alertDays: 3 }, items });
  assert.equal(parsed?.items.length, 1);
  assert.equal(parsed?.alertDays, 3);
  assert.equal(validateBackupPayload({ bad: true }), null);
});
