import type {
  AreaType,
  DaySpecialAlert,
  HourlyGoal,
  PopDecision,
  PopGuide,
  ScreenId,
  SortimentoSetor,
  WeeklyScheduleDay,
} from '../types/blitz';

export const STORAGE_KEY = 'bh_blitz_validade_foto_v1';

export const SCREEN_TITLES: Record<ScreenId, string> = {
  inicio: 'Tela Inicial',
  coleta: 'Nova Coleta — Foto do Produto',
  metas: 'Metas por Horário & Rotina do APP',
  lista: 'Rack de Validade & Planilha',
  alertas: 'Central de Alertas',
  consulta: 'Fornecedores, Bebidas & Sortimentos',
  cronograma: 'Cronograma Semanal da Blitz',
  ajuda: 'Ajuda POP-0002 & Manual APP',
};

export const SECTORS_BY_AREA: Record<AreaType, string[]> = {
  Mercearia: [
    'Limpeza / Pet e Bazar / Perfumaria',
    'Light e Diet / Bomboniere',
    'Biscoito / Conservas',
    'Matinais / Farináceos (Paredão)',
    'Bebidas / Massas',
  ],
  Perecíveis: [
    'Laticínios / Câmaras Resf / Sorvetes',
    'Insumo Padaria / Peixaria Congelado / FLV',
    'Queijos Especiais / Balcão Porcionado',
    'Embutidos e Presuntaria / Cortes Cong. / Pão de Forma',
  ],
};

export const WEEKLY_SCHEDULE: WeeklyScheduleDay[] = [
  {
    dayIndex: 1,
    dayName: 'Segunda-feira',
    mercearia: 'Limpeza / Pet e Bazar / Perfumaria',
    pereciveis: 'Laticínios / Câmaras Resf / Sorvetes',
  },
  {
    dayIndex: 2,
    dayName: 'Terça-feira',
    mercearia: 'Light e Diet / Bomboniere',
    pereciveis: 'Insumo Padaria / Peixaria Congelado / FLV',
  },
  {
    dayIndex: 3,
    dayName: 'Quarta-feira',
    mercearia: 'Biscoito / Conservas',
    pereciveis: 'Queijos Especiais / Balcão Porcionado',
  },
  {
    dayIndex: 4,
    dayName: 'Quinta-feira',
    mercearia: 'Matinais / Farináceos (Paredão)',
    pereciveis: 'Embutidos e Presuntaria / Cortes Cong. In-Natura / Pães Industrializados',
  },
  {
    dayIndex: 5,
    dayName: 'Sexta-feira',
    mercearia: 'Bebidas / Massas',
    pereciveis: 'Acompanhamento / Repescagem Perecíveis',
  },
  {
    dayIndex: 6,
    dayName: 'Sábado (Livre / Auditoria)',
    mercearia: 'Lançamentos pendentes da semana e organização do rack de validade',
    pereciveis: 'Auditoria semanal dos produtos com vencimento nos próximos 15 dias (5.3.2)',
  },
];

export const HOURLY_GOALS: HourlyGoal[] = [
  {
    id: 'h_07_08',
    startH: 7,
    startM: 0,
    endH: 8,
    endM: 0,
    label: '07:00 – 08:00',
    title: 'Abertura, E-mails e Relatórios do Dia Anterior',
    desc: 'Gerar relatório de quebras do dia anterior (conferir quantidades, motivo e tipo de estoque), conferir e-mails no CPD, checar Olho Vivo e gerar relatório de NF da Casa Sem Conferência (Conferência Cega - Casa).',
  },
  {
    id: 'h_08_10',
    startH: 8,
    startM: 0,
    endH: 10,
    endM: 0,
    label: '08:00 – 10:00',
    title: 'Ronda Blitz de Validade (2h Obrigatórias)',
    desc: 'Auditar os corredores do dia (Mercearia ≤ 45d e Perecíveis ≤ 30d), retirar itens em alerta ≤ 2 dias, conferir giro PVPS, colar etiqueta de auditoria no fundo da gôndola e atualizar o Rack de Validade.',
  },
  {
    id: 'h_10_1130',
    startH: 10,
    startM: 0,
    endH: 11,
    endM: 30,
    label: '10:00 – 11:30',
    title: 'Coleta de Consumo Interno, Produção Própria e Impróprios',
    desc: 'Coletar consumo interno e produção própria (fazer até as 12h!), levar ao Fiscal da Doca para selar (Selo Amarelo / Verde), coletar impróprios de todos os setores e recolher itens sem selo na loja.',
  },
  {
    id: 'h_1130_1230',
    startH: 11,
    startM: 30,
    endH: 12,
    endM: 30,
    label: '11:30 – 12:30',
    title: 'Divergências de CD (Prazo 12h) e Rebaixa Portal BH',
    desc: 'Enviar divergências de recebimento para CD Ceasa (ceasa@servcentral.bh) e CD Imperial (jonathan.felipe@servcentral.bh) até as 12h (peso líquido/CX). Solicitar Rebaixa (≤ 20d) no Portal BH com aval do Gerente.',
  },
  {
    id: 'h_1330_1500',
    startH: 13,
    startM: 30,
    endH: 15,
    endM: 0,
    label: '13:30 – 15:00',
    title: 'Trocas de Fornecedores, Câmaras Frias e Rejeitos',
    desc: 'Liberar trocas/NF na presença do promotor (caixas vermelhas), cobrar trocas paradas há +15 dias, auditar câmaras (etiquetas vermelhas ≤ 30d / azuis > 30d), conferir temperatura (Manhã/Tarde/Noite) e pesagem de muxibas/rejeitos.',
  },
  {
    id: 'h_1500_1630',
    startH: 15,
    startM: 0,
    endH: 16,
    endM: 30,
    label: '15:00 – 16:30',
    title: 'Checklist Diário e Fechamento no Sistema (SAS/SSBH)',
    desc: 'Aplicar o Checklist no celular corporativo, enviar TODOS os lançamentos pendentes no computador (Estoque Loja >> F6 >> F9-Enviar: Troca, Consumo, Quebra), validar duplicidades e checar vendas em código errado (IT-0023).',
  },
];

export const DAY_SPECIAL_ALERTS: Record<number, DaySpecialAlert> = {
  1: {
    badge: 'Segunda: Quebra + Ecolix + Seara',
    title: 'Alertas de Segunda-feira (Obrigatórios!)',
    body: '1) Preencher Planilha Fechamento de Quebra da semana anterior e colher assinatura do Gerente. 2) Enviar e-mail de Coleta de Impróprios Líquidos (Ecolix) para coletadeimproprios@supermercadosbh.com.br. 3) Inventário Rotativo: Acompanhamento Estoque Seara.',
  },
  2: {
    badge: 'Terça: Rotativo Carnes',
    title: 'Alerta de Terça-feira — Rotativo de Carnes',
    body: 'Executar o Inventário Rotativo de Carnes (sortimento 019), além da Blitz de Validade (Light/Diet/Bomboniere e Insumo Padaria/Peixaria Cong./FLV).',
  },
  3: {
    badge: 'Quarta: Rotativo Frios',
    title: 'Alerta de Quarta-feira — Rotativo de Frios',
    body: 'Executar o Inventário Rotativo de Frios, além da Blitz de Validade (Biscoito/Conservas e Queijos Especiais/Balcão Porcionado).',
  },
  4: {
    badge: 'Quinta: Rotativo Batata e Tomate',
    title: 'Alerta de Quinta-feira — Rotativo Batata e Tomate',
    body: 'Executar o Inventário Rotativo de Batata e Tomate (sortimento 006), além da Blitz de Validade (Matinais/Farináceos e Embutidos/Cortes Cong./Pães).',
  },
  5: {
    badge: 'Sexta: Rotativo Picanha',
    title: 'Alerta de Sexta-feira — Rotativo de Picanha',
    body: 'Executar o Inventário Rotativo de Picanha (sortimento 019), além da Blitz de Validade (Bebidas/Massas) e conferência de trocas pendentes da semana.',
  },
  6: {
    badge: 'Sábado: Consolidação + Auditoria 15d',
    title: 'Alertas de Sábado — Consolidação & Auditoria',
    body: '1) Consolidar os Checklists da semana e enviar para perdas@servcentral.bh. 2) Auditar produtos do Rack/Painel com vencimento nos próximos 15 dias e organizar pendências.',
  },
  0: {
    badge: 'Domingo: Plantão Validades',
    title: 'Domingo — Acompanhamento de Validades',
    body: 'Verificar itens críticos com vencimento ≤ 2 dias, conferir lanche autorizado de domingo (se aplicável) e manter o controle de temperatura em dia.',
  },
};

export const SORTIMENTOS_SETORES: SortimentoSetor[] = [
  {
    setor: 'FLV (Hortifruti)',
    codigos: 'Sortimento: 006 (Legumes) / 041 (Frutas) | Relatório Quebra (IT-0005/0040): Classe Inicial/Final 0111',
    meta: '3,00% (ou meta loja)',
  },
  {
    setor: 'Açougue',
    codigos: '018 - Aves Resfr/Cong | 019 - Carne Bov Resfr/Cong | 020 - Carne Suína | 029 - Frios Linguiça',
    meta: '1,50%',
  },
  {
    setor: 'Padaria e Confeitaria',
    codigos: '010 - Padaria | 011',
    meta: '2,50%',
  },
  {
    setor: 'Higiene e Perfumaria',
    codigos: '003 - Perfumaria',
    meta: '0,54%',
  },
  {
    setor: 'Limpeza em Geral',
    codigos: '004 - Limpeza-DPH',
    meta: '0,34%',
  },
  {
    setor: 'Pet / Bazar',
    codigos: '005 - Bazar',
    meta: '0,47% (Bazar) / 0,50% (Pet)',
  },
  {
    setor: 'Mercearia Seca',
    codigos: '009 - Matinais | 008 - Conserva | 001 - Mercearia | 121 - Bomboniere | 040 - Separação Especial',
    meta: '0,62%',
  },
  {
    setor: 'Frios',
    codigos: '002, 021, 022, 023, 026, 027, 028, 030, 031, 032, 033, 034, 035, 036, 061, 062, 063, 101',
    meta: '1,50%',
  },
  {
    setor: 'Mercearia Líquida',
    codigos: '007 - Bebidas',
    meta: '0,37%',
  },
];

export const POP_DECISIONS: PopDecision[] = [
  {
    key: 'troca_casa',
    chipLabel: 'Arroz / Açúcar / Mercearia (CD)',
    tone: 'blue',
    title: 'Devolução da Casa (IT-0009) → CD 813 Hibisco (MG) ou CD 863 Viana (ES)',
    body: 'No coletor: Emissão de Nota > Devolução > Depósito > Mercadoria Imprópria. Selecione 813 - CD HIBISCO TROCA (MG) ou 863 - CD VIANA (ES) (para Perecíveis: 820 - CD IMPERIAL MG ou 883 - CD SERRA ES). Depois finalize no SAS/SSBH em Solicitar Nota Fiscal Saída (F6 > Pendente Loja > F9-Enviar). Separe fardarias em pallets/caixas de papelão por sortimento (Salgada, Doce, Bebidas, Bazar, Limpeza/Perfumaria).',
    ref: 'Referência: IT-0009 (Rev.01) & POP-0002 item 5.8',
  },
  {
    key: 'liquidos',
    chipLabel: 'Cerveja / Refrigerante',
    tone: 'blue',
    title: 'Cervejas e Refrigerantes (IT-0005 / POP Rev.01)',
    body: 'Acima de 100 unidades: devolução para o CD (813 Hibisco / 863 Viana). Menor que 100 unidades (ou mercadorias DANIFICADAS): lançar como Troca do Fornecedor; descartar líquido conforme Meio Ambiente e enviar latinhas para o CD como sucata (ou cheias conforme orientação de Trocas/Meio Ambiente).',
    ref: 'Referência: IT-0005 Nota 2 & POP-0002 (Rev.01) item 5.8 Nota 8',
  },
  {
    key: 'sabao_carvao',
    chipLabel: 'Sabão em Pó / Carvão',
    tone: 'blue',
    title: 'Sabão em Pó e Carvão Danificados → NF para CD HIBISCO',
    body: 'Devem ser lançados na NF de devolução de mercadoria imprópria para o CD HIBISCO, realizando a identificação diretamente no produto e conservando sua embalagem padrão, seguindo a orientação de envio das trocas.',
    ref: 'Referência: POP-0002 item 5.8 Nota 2 (pág. 18)',
  },
  {
    key: 'papel_higienico',
    chipLabel: 'Papel Higiênico Danificado',
    tone: 'blue',
    title: 'Papel Higiênico Danificado → Uso Interno da Loja (Selo Verde)',
    body: 'Lançar no apontamento de estoque como Produtos Impróprios – Danificados, retirar os rolos da embalagem, ensacar em sacos de cesta básica, selar conforme padronização de selos (Selo Verde) e armazenar para uso interno da loja. Em grandes quantidades que a loja não conseguirá usar, coletar na NF da casa (ou consultar o Setor de Troca).',
    ref: 'Referência: POP-0002 itens 5.1.5.1 e 5.8 Nota 2 (pág. 18)',
  },
  {
    key: 'vazando',
    chipLabel: 'Aberto / Vazando / Quebrado',
    tone: 'red',
    title: 'Abertos, Vazando ou Quebrados → Impróprio e Descarte na Loja',
    body: 'Mercadorias abertas, vazando, derramando, molhos estourados ou vidros quebrados NÃO devem ser enviadas ao CD de Trocas. Colete como Impróprio no coletor (IT-0005) informando o motivo correto e faça o descarte na própria loja (exceto quando for mercadoria de tratativa com Fornecedor). O descarte físico é feito pelo responsável de cada setor.',
    ref: 'Referência: POP-0002 itens 5.1.4 e 5.8 Nota 1',
  },
  {
    key: 'fornecedor',
    chipLabel: "Troca Fornecedor (Nestlé / Hershey's)",
    tone: 'amber',
    title: 'Devolução Fornecedor → Caixas Vermelhas + Representante (IT-0008)',
    body: "Separe em caixas vermelhas identificadas por fornecedor (lista pré-estabelecida pelo Comercial). O lançamento ocorre sempre na presença do representante (salvo autorização do Comercial). Se passar de 100 unidades, avise o Comercial ANTES de lançar. Para Nestlé/Garoto e Hershey's: coletar como NF de devolução motivo \"baixa de acordo comercial\" (validar códigos/região com o Comercial). Se o fornecedor não estiver atendendo, liste os itens e envie e-mail ao comprador aguardando instruções.",
    ref: 'Referência: POP-0002 itens 5.1.7 e 5.9 (5.9.1 a 5.9.5)',
  },
  {
    key: 'pereciveis_cd',
    chipLabel: 'Requeijão / Manteiga / Bacon (CD Imperial)',
    tone: 'amber',
    title: 'Perecíveis para CD Imperial → Autorização por E-mail ao Comercial',
    body: "Para requeijão camponesa/manteiga, manteiga caracol, manteiga dia a dia, manteiga D'nata, requeijão BH, bacon friall, linguiça matoso, bacon saudali 1KG e linguiça calabresa mellore: envie e-mail ao setor Comercial (Paulo/Diva/Tatiana) informando quantidade, data de fabricação, data de vencimento e motivo do impróprio, e aguarde orientação para devolução ao CD Imperial.",
    ref: 'Referência: POP-0002 item 5.1.4.2 Nota 3 (pág. 4)',
  },
  {
    key: 'carne_gas',
    chipLabel: 'Carne com Gás',
    tone: 'red',
    title: 'Carne com Gás → Conservar Caixa + Acionar Médico Veterinário',
    body: 'NUNCA descarte a caixa de origem! Acione o Médico Veterinário da loja para avaliar a peça. O lançamento só pode ser feito após autorização dele, informando o fornecedor. Se autorizada devolução ao CD Imperial (CD 200), preencha o documento "autorização de envio carne com gás" junto à NF. Em lojas Açougue Nota 10, conserve embalagem + caixa e informe a Friboi.',
    ref: 'Referência: POP-0002 item 5.1.4.2 & Manual APP pág. 38-39',
  },
  {
    key: 'ecolix_liquidos',
    chipLabel: 'Impróprios Líquidos (Ecolix / MTR)',
    tone: 'emerald',
    title: 'Impróprios Líquidos e Laticínios → Coleta Ecolix + MTR + NF 64',
    body: 'PROIBIDO jogar líquidos em ralos ou pias! Apenas itens autorizados pelo fornecedor/promotor para descarte em loja. Toda SEGUNDA-FEIRA envie e-mail para coletadeimproprios@supermercadosbh.com.br (Assunto: Coleta de Impróprios Líquidos, informando Nº da Loja, Paletes e Kg). Emitir MTR no FEAM (Modelo 146465 - Ecolix, IBAMA 160306) e NF no SSBH: Fornecedor 541515 (Ecolix), Tipo NF 64 (Remessa de Resíduos), Produto 289222 (Resíduo Alim Impróprio) + Peso Kg. Imprimir 2 vias de cada (1 motorista + 1 arquivo). Latinhas de alumínio vão cheias para o setor de Trocas!',
    ref: 'Referência: Treinamento Impróprios Líquidos (Abril/2024)',
  },
];

export const POP_GUIDES: PopGuide[] = [
  {
    id: 'troca_central',
    tag: 'Central / CD',
    tagColor: 'bg-blue-100 text-blue-900',
    title: '1. O que vai para o CD de Trocas (Central BH) vs. Descarte em Loja',
    keywords:
      'troca da casa cd hibisco viana central envio devolver descarte arroz acucar fardo vilma santa amalia sabao em po carvao papel higienico vazando quebrado molho vidro cerveja refrigerante liquidos sortimento',
    bullets: [
      '**Vai para o CD de Trocas (Hibisco/Viana) — IT-0009:** produtos impróprios que não têm troca direta com fornecedor (ex: Vilma, Santa Amália, arroz, açúcar) em cronograma quinzenal.',
      '**Como embalar para o CD:** fardarias (arroz, açúcar) em sacos de cesta básica com **6 unidades por fardo** separados por marca; demais produtos em caixas de papelão (Omo ou Ovos) por sortimento: *Mercearia Salgada, Mercearia Doce, Bebidas, Bazar e Limpeza/Perfumaria*.',
      '**Líquidos (cervejas, refrigerantes):** sempre devolver ao CD de Trocas, independentemente da quantidade avariada (5.1.7.4).',
      '**Sabão em Pó e Carvão danificados:** lançar na NF de devolução de mercadoria imprópria para o **CD HIBISCO**, conservando a embalagem padrão.',
      '**Papel Higiênico danificado:** lançar em Impróprios – Danificados, retirar da embalagem, ensacar em saco de cesta básica, selar (Selo Verde) e usar no consumo interno (se for grande volume, coletar na NF da casa).',
      '**NÃO enviar ao CD (Descarte em loja):** mercadorias abertas, vazando, derramando, molhos estourados ou vidros quebrados — lançar como impróprio e descartar na loja (exceto tratativa de fornecedor).',
    ],
  },
  {
    id: 'troca_fornecedor',
    tag: 'Fornecedores',
    tagColor: 'bg-amber-100 text-amber-900',
    title: '2. Quais produtos são Troca de Fornecedor (IT-0008)',
    keywords:
      'troca fornecedor caixas vermelhas representante 100 unidades nestle garoto hersheys acordo comercial tipo 2 comprador email',
    bullets: [
      '**Lista de Fornecedores:** segue a lista pré-estabelecida pelo Comercial (visível no coletor). Os itens ficam em **caixas vermelhas** identificadas por fornecedor.',
      '**Presença do Representante:** o processo deve ocorrer sempre na presença do representante (exceto se autorizado pelo Comercial), que define se haverá descarte em loja ou recolhimento por caminhão.',
      '**Regra das 100 unidades:** se houver mais de **100 unidades** inadequadas de um fornecedor de Troca, avisar o setor Comercial ANTES de fazer o lançamento (5.1.7.3).',
      "**Nestlé / Garoto e Hershey's:** coletar como NF de devolução motivo *baixa de acordo comercial* (validar códigos e tratativa regional de Hershey's com o Comercial).",
      '**Fornecedor que não atende:** listar os produtos e enviar e-mail ao comprador do item, aguardando instrução para descartar.',
      '**Recolhimento em "bom estado" (avaria de lote):** emitir NF **TIPO 2** manualmente no computador (5.9 Nota 2).',
    ],
  },
  {
    id: 'motivos_improprios',
    tag: 'IT-0005',
    tagColor: 'bg-red-100 text-red-800',
    title: '3. Os 6 Motivos de Apontamento de Produtos Impróprios',
    keywords:
      'motivos improprios vencido danificado degustacao deteriorado carne com gas furto ovos bandeja mucarela veterinario friboi',
    bullets: [
      '**Vencido:** mercadorias vencidas (ex: ovos, carnes porcionadas). Antes, conferir se é troca de fornecedor ou envio autorizado à central.',
      '**Danificado:** embalagem vazando, derramando, estourada ou quebrada.',
      '**Degustação:** produto consumido na loja (deixaram embalagem vazia ou pela metade).',
      '**Deteriorado:** produto dentro da validade que deu mau cheiro, apodreceu ou perdeu qualidade (Hortifruti, Açougue, produção própria, bandejas de muçarela, linguiças).',
      '**Carne com Gás:** peça com mau cheiro ou cor inadequada na abertura. Conservar a caixa, acionar o **Veterinário** e informar o fornecedor no lançamento.',
      '**Furto:** quando o produto foi levado e deixaram apenas a embalagem.',
    ],
  },
  {
    id: 'selos_cores',
    tag: 'Selos BH',
    tagColor: 'bg-emerald-100 text-emerald-800',
    title: '4. Padrão de Cores dos Selos de Prevenção de Perdas (pág. 7)',
    keywords: 'selo amarelo verde azul branco fiscal de loja consumo interno quebra limpeza degustacao colaborador',
    bullets: [
      '**SELO AMARELO:** produtos em bom estado requisitados para uso da loja (consumo interno e produção própria).',
      '**SELO VERDE:** produtos que estão na quebra (apontados como impróprios), mas podem ser usados na loja (ex: detergente sem tampa, água sanitária amassada, papel higiênico danificado).',
      '**SELO AZUL:** produtos liberados para ação interna na loja (ex: degustação, café da manhã).',
      '**SELO BRANCO:** produtos de uso e consumo dos colaboradores (ex: produtos comprados em loja).',
    ],
  },
  {
    id: 'consumo_interno',
    tag: 'Lanche Autorizado (Rev.01)',
    tagColor: 'bg-purple-100 text-purple-800',
    title: '5. Consumo Interno, Limpeza e Lanche Autorizado (Lista Oficial + Proibidos)',
    keywords:
      'consumo interno limpeza now quimica m pires lanche autorizado prestadores operador caixa proibido carnes mussarela presunto batata palha milho ervilha maionese ketchup leite manteiga manutencao noturna',
    bullets: [
      '**Lanche Funcionários (Segunda a Sábado — menor custo):** Pão Francês, Margarina (*proibido Manteiga*), Refresco e Café (menor custo).',
      '**Lanche Domingos e Feriados (menor custo):** Pão Francês, Salsicha, Molho de Tomate e Refrigerante. *OBS: Pimentão Verde, Cebola, Tomate e Sal podem ser usados para o molho do Cachorro-Quente (lançar no consumo interno).*',
      '**EXPRESSAMENTE PROIBIDOS no lanche de funcionários:** **Carnes, Mussarela, Presunto, Batata Palha, Milho, Ervilha, Maionese, Ketchup e Leite** (qualquer item não autorizado será tratado com o Gerente).',
      '**Manutenção Noturna (Prestadores de Serviço):** autorizados Pão Francês, Presunto, Mussarela e Refrigerante (lançar em *Consumo Interno – Prestadores de Serviço*).',
      '**Limpeza & Horário:** priorizar **Now Química (14948)**, **M. Pires** e **Minas Wipe (105236)**; se faltar, checar área de Troca (Selo Verde) com aval do Gerente. Requisitar preferencialmente **até as 12h**.',
    ],
  },
  {
    id: 'camaras_rejeitos',
    tag: 'Perecíveis & Açougue',
    tagColor: 'bg-cyan-100 text-cyan-900',
    title: '6. Câmaras Frias (PVPS), Temperatura e Rejeitos/Muxiba (5.5–5.7)',
    keywords:
      'pvps camara fria vermelha azul temperatura -12 8 graus rejeito muxiba embutidos acougue saco transparente fiscal doca mtr',
    bullets: [
      '**Câmaras Frias (PVPS):** Primeiro que Vence, Primeiro que Sai. Sinalizar caixas no recebimento em **VERMELHO** se vencimento ≤ 30 dias e **AZUL** se > 30 dias.',
      '**Temperatura (3x/dia — Manhã, Tarde, Noite):** Congelamento/Freezer ≤ **-12°C**; Resfriamento/Balcões ≤ **8°C**; Ante-câmara/Salas de preparo **12°C a 16°C**.',
      '**Muxibas (Açougue):** devem ser brancas, sem gordura e sem parte vermelha. **NÃO lançar em impróprios** (já entra no rendimento).',
      '**Embutidos (Rejeito):** somente pontas, fora da embalagem, sem peças inteiras. Transferir para saco transparente, selar com o fiscal da doca e pesar diariamente.',
    ],
  },
  {
    id: 'divergencias_rotinas',
    tag: 'Rotinas & Metas',
    tagColor: 'bg-slate-200 text-slate-800',
    title: '7. Divergências de CD, Checklist, Quebras e Metas (5.10–5.15)',
    keywords:
      'divergencia cd imperial ceasa falta sobra tipo 11 peso liquido 12h checklist celular corporativo quebra segunda meta flv acougue padaria rebaixa',
    bullets: [
      '**Divergências de CD (até 12h, exceto fim de semana):** conferir pelo **peso líquido**. CD Imperial: `pce.imperial@supermercadosbh.com.br` | CD Ceasa: `ceasadivergencia@supermercadosbh.com.br`. Falta autorizada gera NF de devolução **Tipo 11 (Transferência)**.',
      '**Checklist Fácil (semanal):** responder apenas no **celular corporativo da loja** (proibido telefone pessoal!) e colher assinatura do Gerente.',
      '**Fechamento de Quebra:** preencher planilha toda **segunda-feira** (IT-0040), imprimir relatório de quebras **diariamente** e atualizar o quadro de quebras mensalmente (últimos 3 meses).',
      '**Metas de Quebra (pág. 26):** Padaria 2,50% · Açougue 1,50% · Frios 1,50% · FLV 3,00% (ou meta individual da loja) · Mercearia Seca 0,62% · Higiene/Perfumaria 0,54% · Bazar 0,50% · Mercearia Líquida 0,37% · Limpeza 0,34%.',
      '**Rebaixa (≤ 20 dias):** solicitar no Portal BH / planilha com autorização do Gerente e enviar para `pesquisa@servcentral.bh` (se preço não voltar ao normal: `pesquisa@supermercadosbh.com.br`).',
    ],
  },
  {
    id: 'ecolix_liquidos_guide',
    tag: 'Meio Ambiente / Ecolix',
    tagColor: 'bg-emerald-100 text-emerald-900',
    title: '8. Descarte de Impróprios Líquidos — Ecolix, MTR e Nota Fiscal (Abril/24)',
    keywords:
      'ecolix liquidos laticinios mtr feam 541515 289222 tipo 64 remessa residuos precend copasa ralo pia latinha aluminio segunda coletadeimproprios matheus harley',
    bullets: [
      '**Autorizados para descarte Ecolix (PRECEND):** Bebidas (cervejas, refrigerantes, sucos, vinhos, destilados, energéticos, águas), Laticínios (iogurtes, leite, queijos, requeijão, leite condensado/creme de leite) e Diversos — *somente quando já autorizados pelo fornecedor/promotor para descarte em loja*.',
      '**PROIBIÇÕES:** **Proibido descartar qualquer líquido em ralos ou pias!** Latinhas de alumínio devem ser separadas **cheias** para o setor de Trocas; líquidos impróprios de limpeza devem ser usados na manutenção da própria loja.',
      '**Agendamento (Toda Segunda-feira):** enviar e-mail para `coletadeimproprios@supermercadosbh.com.br` com Assunto *"Coleta de Impróprios Líquidos"*, informando Nº da Loja, Paletes e Kg (ex: Loja 242 — 2 Paletes – 70 Kg).',
      '**Emissão de MTR (FEAM):** `Manifesto > Novo MTR usando Modelo` → Pesquisar Modelo **146465 - PRODUTOS IMPRÓPRIOS - ECOLIX** (IBAMA 160306) → informar Peso (Kg), responsável, motorista, placa e data → Salvar e imprimir **2 vias assinadas** (1 motorista + 1 arquivo).',
      '**Emissão de NF (SSBH):** `Movimentos > Faturamento > Nota Fiscal Saída > Solicitar Nota Fiscal Saída` → F2-Novo → Fornecedor **541515** (Ecolix) → Tipo NF **64** (Remessa de Resíduos) → Novo → Produto **289222** (RESIDUO ALIM IMPRÓPRIO) + Quantidade (Kg) → Gravar → F3-Gravar → Anotar Nº Pedido → F9-Enviar. Aguardar 5 min e imprimir em `Reemitir Nota de Saída` (campo Nº Pedido Dev) em 2 vias.',
      '**Contatos Meio Ambiente:** Matheus Miranda (31) 3117-2640 / 99501-5504 (`Matheus.miranda@supermercadosbh.com.br`) e Harley Bessa (`Harley.bessa@supermercadosbh.com.br`).',
    ],
  },
  {
    id: 'coletor_ssbh_guide',
    tag: 'IT-0005 / 0007 / 0008 / 0009',
    tagColor: 'bg-blue-100 text-blue-900',
    title: '9. Instruções Oficiais: Coletor, Devoluções (CDs 813/820) e Alterações (Mayara)',
    keywords:
      'it0005 it0007 it0008 it0009 coletor ssbh sas estoque loja f6 f9 acumular emissao nota cd 813 hibisco cd 820 imperial cd 863 viana cd 883 serra mayara lista troca',
    bullets: [
      '**IT-0005 (Apontamentos & Correções):** Conferir em `Movimentos > Controle de Estoque > Estoque > Estoque Loja` (ou `Produtos Para Troca`). **Precisou corrigir/alterar um lançamento já enviado?** Envie e-mail para `mayara@supermercadosbh.com.br` informando o código do lançamento! Para imprimir cópia de troca p/ fornecedor: `Relatórios > Controle de Estoque > Produtos > Lista Troca`.',
      '**IT-0007 (Blitz no Coletor):** A função **Acumular** na Blitz só pode ser usada se a coleta for **finalizada no mesmo dia** (pois cada dia é um sortimento diferente). Finalizar no PC em `Estoque Loja` (2x F6 → Pendente → F9-Enviar).',
      '**IT-0008 (Devolução Fornecedor):** `Emissão de Nota > Devolução > Fornecedor` → *Mercadoria Imprópria* ou *Baixa de Estoque Acordo Comercial* (no PC a razão social aparece como **Supermercados BH**) → finalizar em `Movimentos > Faturamento > Nota Fiscal Saída > Solicitar Nota Fiscal Saída` (2x F6 → Pendente Loja → F9-Enviar).',
      '**IT-0009 (Devolução Troca da Casa — Códigos Oficiais de CD):** `Emissão de Nota > Devolução > Depósito > Mercadoria Imprópria` → **Perecíveis:** **820 - CD Imperial (MG)** ou **883 - CD Serra (ES)** | **Demais casos:** **813 - CD Hibisco Troca (MG)** ou **863 - CD Viana (ES)**.',
    ],
  },
  {
    id: 'inventarios_it23_it24',
    tag: 'IT-0023 & IT-0024',
    tagColor: 'bg-indigo-100 text-indigo-900',
    title: '10. Inventários (Açougue IT-0024, FLV, Rotativos, Bobinas) & Produtos Vendidos (IT-0023)',
    keywords:
      'it0023 it0024 inventario acougue hortifruti flv acompanha produto codigo errado operadora caixa arredondamento 490 500 bobinas 41655 sacolinhas 41515 caixa preta 45996 carrinhos 30835 rotativo seara picanha batata tomate',
    bullets: [
      '**IT-0023 (Acompanhamento de Produtos Vendidos — FLV):** `Relatórios > Controle de Estoque > Produtos > Acompanha Produto` → Dt. Inicial (1º do mês), Dt. Final (ontem), Qtd. Venda *Todos*, Tipo *Sortimento* → F3-Visualizar. Confrontar com pedidos para detectar vendas em código errado e orientar Operadoras de Caixa.',
      '**IT-0024 (Inventário Açougue):** Na véspera: retirar caixas vazias, agrupar por produto com peso líquido virado p/ frente, somar pesos e colar Tag + etiqueta amarela. Sequência: 1º Balcão Serviço → 2º Câmara p/ balcão → 3º Autosserviço → 4º Câmaras. **Bife bandeja pesa no código da peça inteira!** Atenção a **ponto vs. vírgula** (`100,00kg`).',
      '**Regras Gerais de Inventário:** Arredondamento: 10g–490g p/ baixo; 500g–990g p/ cima (após somar todas as caixas). Mercadoria recebida no dia do inventário NÃO é contada. Quebra do dia e carne com gás pendente contam como mercadoria boa e são tratadas depois. Todas as NFs dos CDs e transferências devem ser finalizadas dentro do período.',
      '**Códigos de Estoque por Lista (SSBH):** Bobinas (15/15d) = **41655** | Sacolinhas (dividir qtd dos caixas por 1000 = fardos) = **41515** | Caixa Preta = **45996** | Carrinhos = **30835**.',
    ],
  },
  {
    id: 'regras_ouro_contatos',
    tag: 'Princípios & Contatos',
    tagColor: 'bg-yellow-100 text-yellow-900',
    title: '11. Regras de Ouro, Proibições e Contatos Oficiais do Setor de Perdas',
    keywords:
      'luvas epi piavaca vassoura mix pan 1261 now quimica 14948 minas wipe 105236 manteiga extrato tomate principios stephane alexsander jonathan leonardo telefone email perdas',
    bullets: [
      '**3 Princípios Básicos do APP (Manual pág. 88):** 1º Não ser conivente com erros da loja (nunca esconder quebra ou deixar de coletar consumo não autorizado); 2º Garantir que todos os apontamentos foram realizados corretamente; 3º Conhecer as quebras dos setores e seus principais motivos.',
      '**Proibições Importantes:** **Luvas** (proibido pegar na área de venda — só via Pedido EPI na Segurança do Trabalho); **Vassoura Piaçava** (proibida nos setores — só no depósito); **Mix Pan (1261)** (não pegar na loja insumos de padaria que podem ser pedidos pela Mix Pan, nem itens fora da receita como Fini/Kit Kat); **Lanche** (proibido manteiga e proibido extrato de tomate).',
      '**Fornecedores de Limpeza Uso Interno:** Now Química (`14948`) e Minas Wipe (`105236`).',
      '**Contatos Oficiais (Manual APP & POP):** Perdas Stephane `perdas@servcentral.bh` · Alexsander `perdas2@servcentral.bh` · Tel: **(31) 3368-2657 / (31) 9 8400-5407** · Divergência CD Imperial (Jonathan): `jonathan.felipe@servcentral.bh` · Transferências/Devoluções CD Imperial (Leonardo): `leonardo.gomes@servcentral.bh` · Divergência FLV/Ceasa: `ceasa@servcentral.bh`.',
    ],
  },
  {
    id: 'it10_it16_it40_guide',
    tag: 'IT-0010 / 0015 / 0016 / 0040',
    tagColor: 'bg-rose-100 text-rose-900',
    title: '12. Divergências (IT-0010), NFs Pendentes 48h (IT-0016) e Fechamento de Quebra (IT-0040)',
    keywords:
      'it0010 it0015 it0016 it0040 it0042 divergencia 89058 ceasa imperial 48 horas cancelamento nf pendente sem conferencia quebra 50 por cento 0111 hortifrutigranjeiros classe inicial estoque por lista 67598 nota 10',
    bullets: [
      '**IT-0010 (Divergências de CD):** **CD Imperial:** enviar planilha no mesmo dia (entregas após 16h → até 12h do dia seguinte) para `pce.imperial@supermercadosbh.com.br` (conferir pelo peso líquido; retorno em 24h; NF com movimentação física exige e-mail de autorização). **FLV (Ceasa):** enviar em até 12h (em caixas) para `ceasadivergencia@supermercadosbh.com.br`; em FALTA/FORA DE QUALIDADE emitir NF de Transferência para o CD **cód. 89058** via SAS e enviar a NF por e-mail.',
      '**IT-0016 (NFs Pendentes — Regra das 48h):** `Relatórios > Controle de Estoque > Entradas > Conferência Cega-Casa` (1º do mês até ontem, todos CDs, Status *Não – Sem Conferência*). Se a mercadoria não chegou, solicitar cancelamento da NF em **até 48 horas**; passando de 48h, dar entrada na NF e emitir **NF de transferência para o CD**!',
      '**IT-0040 (Fechamento de Quebra & Alerta >50%):** `Relatórios > Controle de Estoque > Estoque > Estoque Loja` (1º do mês até domingo, um setor por vez). **Atenção FLV:** usar **Classe Inicial 0111 e Classe Final 0111** (NÃO usar Sortimento!). Sinalizar produtos com quebra **maior que 50%** e entregar cópia do relatório em mãos para encarregados e Gerente.',
      '**IT-0015 (Contagem de Estoques) & Nota 10:** Ao lançar *Tipo Estoque = Estoque por Lista*, **não preencher Sortimento** (apenas o nº do Modelo Lista). Lojas Açougue Nota 10 acompanham rejeitos pela **lista nº 67598**.',
    ],
  },
];
