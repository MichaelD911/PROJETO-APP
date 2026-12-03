import { Database, Search } from 'lucide-react';
import {
  BEBIDAS_TROCA,
  CODIGOS_FORNECEDOR,
  FORNECEDORES_TROCA,
} from '../data/lookupTables';
import type { ConsultaSubTab } from '../types/blitz';
import {
  searchBebidasTroca,
  searchCodigosFornecedor,
  searchFornecedoresTroca,
  searchSortimentos,
} from '../utils/blitzLogic';

interface ConsultaScreenProps {
  subTab: ConsultaSubTab;
  query: string;
  onChangeSubTab: (sub: ConsultaSubTab) => void;
  onChangeQuery: (q: string) => void;
}

export function ConsultaScreen({
  subTab,
  query,
  onChangeSubTab,
  onChangeQuery,
}: ConsultaScreenProps) {
  const subTabs: Array<{ id: ConsultaSubTab; label: string }> = [
    { id: 'troca', label: `Apontamento Troca (${FORNECEDORES_TROCA.length})` },
    { id: 'codigos', label: `Códigos Fornecedor (${CODIGOS_FORNECEDOR.length})` },
    { id: 'bebidas', label: `Bebidas Troca (${BEBIDAS_TROCA.length})` },
    { id: 'sortimentos', label: 'Sortimentos (9 Setores)' },
  ];

  const fornMatches = subTab === 'troca' ? searchFornecedoresTroca(query) : [];
  const codMatches = subTab === 'codigos' ? searchCodigosFornecedor(query) : [];
  const bebMatches = subTab === 'bebidas' ? searchBebidasTroca(query) : [];
  const sortMatches = subTab === 'sortimentos' ? searchSortimentos(query) : [];

  let countInfo = '';
  if (subTab === 'troca') {
    countInfo = `Exibindo ${fornMatches.length} de ${FORNECEDORES_TROCA.length} fornecedores de Apontamento — Troca (fazer na presença do promotor).`;
  } else if (subTab === 'codigos') {
    countInfo = `Exibindo ${codMatches.length} de ${CODIGOS_FORNECEDOR.length} códigos de fornecedores (Nota / Troca — tratativas junto ao Comercial).`;
  } else if (subTab === 'bebidas') {
    countInfo =
      bebMatches.length > 80
        ? `Encontradas ${bebMatches.length} bebidas (mostrando as primeiras 80 — digite marca, código ou fornecedor para filtrar).`
        : `Exibindo ${bebMatches.length} bebidas autorizadas para Troca (de ${BEBIDAS_TROCA.length} cadastradas).`;
  } else {
    countInfo = `Sortimentos oficiais dos ${sortMatches.length} setores + Códigos de CDs (IT-0009/0010) e Listas (IT-0015).`;
  }

  return (
    <section aria-label="Consulta de Fornecedores e Códigos" className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-3.5">
        <div>
          <h2 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
            <Database className="w-5 h-5 text-blue-800 shrink-0" />
            <span>Consulta Oficial: Fornecedores, Bebidas de Troca &amp; Sortimentos</span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Base completa: <strong>{FORNECEDORES_TROCA.length}</strong> fornecedores de Apontamento
            Troca, <strong>{CODIGOS_FORNECEDOR.length}</strong> códigos Nota/Troca Comercial,{' '}
            <strong>{BEBIDAS_TROCA.length}</strong> bebidas de troca e{' '}
            <strong>Sortimentos dos Setores</strong>.
          </p>
        </div>

        {/* Sub-tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {subTabs.map((t) => {
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeSubTab(t.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-blue-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            aria-label="Pesquisar fornecedores, bebidas ou sortimentos"
            placeholder="Digite nome do produto, fornecedor ou código (ex: Heineken, Coca, 12361, Danone, Frios, 019)..."
            value={query}
            onChange={(e) => onChangeQuery(e.target.value)}
            className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <p className="text-xs font-semibold text-slate-500 tabular-nums">{countInfo}</p>

        {/* Results */}
        <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1">
          {subTab === 'troca' &&
            (fornMatches.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-8">
                Nenhum fornecedor encontrado.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {fornMatches.map(([cod, nome]) => (
                  <div
                    key={`${cod}-${nome}`}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-xs sm:text-sm text-slate-900 truncate">{nome}</p>
                      <p className="text-[11px] text-emerald-700 font-semibold">
                        Apontamento de Troca · Caixa Vermelha
                      </p>
                    </div>
                    <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-blue-900 text-yellow-300 shrink-0 tabular-nums">
                      {cod}
                    </span>
                  </div>
                ))}
              </div>
            ))}

          {subTab === 'codigos' &&
            (codMatches.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-8">
                Nenhum fornecedor encontrado.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {codMatches.map(([cod, nome], i) => (
                  <div
                    key={`${cod}-${i}`}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-xs sm:text-sm text-slate-900 truncate">{nome}</p>
                      <p className="text-[11px] text-amber-800 font-semibold">
                        Nota / Troca Comercial
                      </p>
                    </div>
                    <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-amber-100 text-amber-950 border border-amber-300 shrink-0 tabular-nums">
                      {cod}
                    </span>
                  </div>
                ))}
              </div>
            ))}

          {subTab === 'bebidas' &&
            (bebMatches.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-8">
                Nenhuma bebida encontrada. Tente &quot;Heineken&quot;, &quot;Coca&quot;,
                &quot;Amstel&quot;, &quot;Brahma&quot; ou o código.
              </p>
            ) : (
              <div className="space-y-2">
                {bebMatches.slice(0, 80).map(([cf, fn, cp, desc], i) => (
                  <div
                    key={`${cf}-${cp}-${i}`}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-xs sm:text-sm text-slate-900">{desc}</p>
                      <p className="text-[11px] text-slate-500 truncate">
                        Fornecedor: <strong className="text-slate-700">{fn}</strong> (Cód. Forn:{' '}
                        <span className="font-mono">{cf}</span>)
                      </p>
                    </div>
                    <span className="self-start sm:self-center font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-900 border border-blue-200 shrink-0 tabular-nums">
                      Cód. {cp}
                    </span>
                  </div>
                ))}
              </div>
            ))}

          {subTab === 'sortimentos' && (
            <div className="space-y-2.5">
              {!query.trim() && (
                <div className="rounded-xl border-2 border-blue-200 bg-blue-50/70 p-4 space-y-2">
                  <h4 className="font-extrabold text-xs text-blue-950">
                    Códigos Essenciais de CDs, Classes e Listas (IT-0009 / 0010 / 0015 / 0040)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-800">
                    <div className="bg-white rounded-lg px-3 py-2 border border-blue-100">
                      <strong>CD Troca Casa (MG):</strong> <code className="font-mono">813</code>{' '}
                      Hibisco · <strong>(ES):</strong> <code className="font-mono">863</code> Viana
                    </div>
                    <div className="bg-white rounded-lg px-3 py-2 border border-blue-100">
                      <strong>CD Perecíveis (MG):</strong> <code className="font-mono">820</code>{' '}
                      Imperial · <strong>(ES):</strong> <code className="font-mono">883</code> Serra
                    </div>
                    <div className="bg-white rounded-lg px-3 py-2 border border-blue-100">
                      <strong>CD Ceasa (Transf. Falta FLV):</strong>{' '}
                      <code className="font-mono">89058</code>
                    </div>
                    <div className="bg-white rounded-lg px-3 py-2 border border-blue-100">
                      <strong>Classe Quebra FLV:</strong> <code className="font-mono">0111</code> ·{' '}
                      <strong>Açougue Nota 10:</strong> <code className="font-mono">67598</code>
                    </div>
                    <div className="bg-white rounded-lg px-3 py-2 border border-blue-100 sm:col-span-2">
                      <strong>Listas Inventário (IT-0015):</strong> Bobinas{' '}
                      <code className="font-mono">41655</code> · Sacolinhas{' '}
                      <code className="font-mono">41515</code> · Caixa Preta{' '}
                      <code className="font-mono">45996</code> · Carrinhos{' '}
                      <code className="font-mono">30835</code>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {sortMatches.map((s) => (
                  <div
                    key={s.setor}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-extrabold text-sm text-blue-950">{s.setor}</h4>
                      <span className="text-xs font-bold text-emerald-800 tabular-nums">
                        Meta: {s.meta}
                      </span>
                    </div>
                    <p className="text-xs font-mono text-slate-700 bg-slate-50 rounded-lg px-2.5 py-2 border border-slate-100 leading-relaxed">
                      {s.codigos}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
