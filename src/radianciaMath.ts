import { RADIANCIA_FONTES, RADIANCIA_PROFISSOES } from './constants';
import type {
  CharacterAttributes,
  CharacterSheet,
  RadianciaAttrKey,
  RadianciaEssencia,
  RadianciaPatamar,
  RadianciaSheetData,
  RadianciaVetores,
} from './types';

export const RADIANCIA_ATTRIBUTE_FIELDS: { key: RadianciaAttrKey; label: string; short: string }[] = [
  { key: 'forca', label: 'Força', short: 'F' },
  { key: 'destreza', label: 'Destreza', short: 'D' },
  { key: 'vigor', label: 'Vigor', short: 'V' },
  { key: 'intelecto', label: 'Intelecto', short: 'I' },
  { key: 'carisma', label: 'Carisma', short: 'C' },
  { key: 'expressao', label: 'Expressão', short: 'E' },
];

export const DEFAULT_RADIANCIA_ATTRIBUTES: CharacterAttributes = {
  forca: 0,
  destreza: 0,
  vigor: 0,
  intelecto: 0,
  carisma: 0,
  expressao: 0,
};

export interface RadianciaSkillDefinition {
  name: string;
  formula: (a: CharacterAttributes) => number;
}

export const RADIANCIA_SKILLS: RadianciaSkillDefinition[] = [
  { name: 'Acrobacia', formula: a => ((a.destreza * 2) + a.forca) / 3 },
  { name: 'Adestramento', formula: a => (a.intelecto + a.carisma + a.destreza) / 3 },
  { name: 'Atletismo', formula: a => ((a.forca * 2) + a.destreza) / 3 },
  { name: 'Atuação', formula: a => ((a.carisma * 3) + a.intelecto) / 4 },
  { name: 'Blefe', formula: a => (a.intelecto + a.carisma) / 2 },
  { name: 'Burocracia', formula: a => ((a.intelecto * 3) + (a.carisma * 2) + a.vigor) / 6 },
  { name: 'Ciências', formula: a => ((a.intelecto * 4) + a.expressao) / 5 },
  { name: 'Computação', formula: a => ((a.intelecto * 4) + a.destreza) / 5 },
  { name: 'Conhecimento', formula: a => ((a.intelecto * 3) + (a.expressao * 2) + a.carisma) / 6 },
  { name: 'Cultura', formula: a => ((a.expressao * 3) + (a.carisma * 2) + a.intelecto) / 6 },
  { name: 'Diplomacia', formula: a => (a.carisma + a.intelecto) / 2 },
  { name: 'Direção', formula: a => ((a.destreza * 3) + (a.intelecto * 2) + a.vigor) / 6 },
  { name: 'Enganação', formula: a => ((a.carisma * 2) + a.intelecto) / 3 },
  { name: 'Engenharia', formula: a => ((a.intelecto * 3) + (a.destreza * 2) + a.forca) / 6 },
  { name: 'Exploração', formula: a => (a.intelecto + a.destreza + a.expressao) / 3 },
  { name: 'Fortitude', formula: a => ((a.vigor * 5) + a.forca) / 6 },
  { name: 'Furtividade', formula: a => ((a.destreza * 3) + a.intelecto) / 4 },
  { name: 'História', formula: a => ((a.intelecto * 5) + a.expressao) / 6 },
  { name: 'Idiomas', formula: a => ((a.intelecto * 3) + (a.carisma * 2) + a.expressao) / 6 },
  { name: 'Iniciativa', formula: a => a.destreza },
  { name: 'Intimidação', formula: a => ((a.carisma * 2) + (a.forca * 2) + a.vigor) / 5 },
  { name: 'Intuição', formula: a => ((a.expressao * 2) + a.intelecto) / 3 },
  { name: 'Investigação', formula: a => a.intelecto },
  { name: 'Jogatina', formula: a => ((a.destreza * 2) + (a.intelecto * 2) + a.expressao) / 5 },
  { name: 'Ladinagem', formula: a => ((a.destreza * 3) + a.intelecto + a.expressao) / 5 },
  { name: 'Luta', formula: a => ((a.forca * 3) + (a.destreza * 2) + a.intelecto + a.expressao) / 7 },
  { name: 'Manha', formula: a => ((a.intelecto * 2) + (a.expressao * 2) + a.carisma) / 5 },
  { name: 'Medicina', formula: a => ((a.intelecto * 2) + a.destreza) / 3 },
  { name: 'Natureza', formula: a => ((a.intelecto * 3) + a.expressao + a.carisma) / 5 },
  { name: 'Percepção', formula: a => ((a.intelecto * 5) + a.destreza) / 6 },
  { name: 'Política', formula: a => ((a.carisma * 4) + (a.intelecto * 2) + a.expressao) / 7 },
  { name: 'Pontaria', formula: a => ((a.destreza * 5) + a.intelecto) / 6 },
  { name: 'Poder', formula: a => ((a.expressao * 3) + (a.vigor * 2) + a.intelecto) / 6 },
  { name: 'Prestidigitação', formula: a => ((a.destreza * 4) + a.intelecto + a.expressao) / 6 },
  { name: 'Reflexos', formula: a => ((a.destreza * 2) + a.intelecto) / 3 },
  { name: 'Sobrevivência', formula: a => ((a.vigor * 4) + a.forca + a.expressao) / 6 },
  { name: 'Tática', formula: a => (a.intelecto + 1) / 2 },
  { name: 'Teologia', formula: a => (a.intelecto + a.expressao) / 2 },
  { name: 'Vontade', formula: a => ((a.expressao * 3) + (a.intelecto * 2) + a.vigor) / 6 },
];

export const PATAMAR_REQUISITO: Record<RadianciaPatamar, number> = {
  Leve: 1,
  Intermediário: 4,
  Pesado: 7,
  Poderoso: 10,
  Extremo: 13,
};

export const RADIANCIA_VETORES_META: {
  key: keyof RadianciaVetores;
  label: string;
  describe: (v: number) => string;
}[] = [
  { key: 'impacto', label: 'Impacto', describe: v => `Toque, +${v} no dano, arremesso de ${v * 2} células` },
  { key: 'alcance', label: 'Alcance', describe: v => `${12 + 2 * v} células` },
  { key: 'amplitude', label: 'Amplitude', describe: v => `alcance 6, área de ${1 + 2 * v} células` },
  { key: 'imposicao', label: 'Imposição', describe: v => `alcance 6, limiar −${v}` },
  { key: 'persistencia', label: 'Persistência', describe: v => `alcance 6, ⌊dano ÷ 2⌋ nos próximos ${v} turnos do alvo` },
  { key: 'multiplicidade', label: 'Multiplicidade', describe: v => `alcance 6, ${1 + v} alvos` },
];

export function getRadianciaTier(level: number): string {
  const n = Number.isFinite(level) ? level : 1;
  if (n <= 10) return 'Desperto';
  if (n <= 20) return 'Vigilante';
  if (n <= 30) return 'Defensor';
  if (n <= 40) return 'Campeão';
  if (n <= 50) return 'Titã';
  return 'Paradigma';
}

export function normalizeTextKey(str: string): string {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

export function createDefaultVetores(): RadianciaVetores {
  return {
    impacto: 0,
    alcance: 0,
    amplitude: 0,
    imposicao: 0,
    persistencia: 0,
    multiplicidade: 0,
  };
}

export function createDefaultRadianciaData(): RadianciaSheetData {
  const fonte = RADIANCIA_FONTES[0];
  return {
    fonte: fonte.name,
    inatoChoiceAttr: 'vigor',
    fonteHabilidadeNome: fonte.abilityName,
    fonteHabilidadeDesc: '',
    jaMorriUsada: false,
    profissao: 'Estudante',
    renda: 10,
    pvTreino: 0,
    peTreino: 0,
    pvEsforco: 0,
    peEsforco: 0,
    pvFratura: 0,
    peFratura: 0,
    pvBonus: 0,
    peBonus: 0,
    defesaBonus: 0,
    movBonus: 0,
    marcasAlmaBonus: 0,
    limiteGrausBonus: 0,
    limiteCalibracaoBonus: 0,
    ptExtras: 0,
    essenciaTreino: 0,
    vetorTreino: 0,
    tracosTreino: 0,
    talentosTreino: 0,
    respirosUsados: 0,
    skillBonus: {},
    essencias: [],
    vetores: createDefaultVetores(),
    tracos: [],
    talentos: [],
    fraturas: [],
    reputacao: '',
    identidade: '',
    dinheiro: 0,
    recursos: 0,
    itens: [],
    itensForjados: [],
  };
}

export function getRadianciaData(character: CharacterSheet): RadianciaSheetData {
  const raw = character.supplementData?.radiancia;
  const def = createDefaultRadianciaData();
  if (!raw) return def;
  return {
    ...def,
    ...raw,
    vetores: { ...createDefaultVetores(), ...(raw.vetores || {}) },
    skillBonus: { ...(raw.skillBonus || {}) },
    essencias: Array.isArray(raw.essencias) ? raw.essencias : [],
    tracos: Array.isArray(raw.tracos) ? raw.tracos : [],
    talentos: Array.isArray(raw.talentos) ? raw.talentos : [],
    fraturas: Array.isArray(raw.fraturas) ? raw.fraturas : [],
    itens: Array.isArray(raw.itens) ? raw.itens : [],
    itensForjados: Array.isArray(raw.itensForjados) ? raw.itensForjados : [],
  };
}

export function getEssenciaCaps(essencia: RadianciaEssencia) {
  const valor = Number(essencia.valor || 0);
  const recebidos = Number(essencia.recebidos || 0);
  const maxTipos = Math.max(2, 2 + Math.floor((valor - 3) / 3));
  const maxEfeitos = 5 + (recebidos >= 7 ? 1 : 0) + (recebidos >= 14 ? 1 : 0);
  const maxCaracteristicas = 3 + (recebidos >= 15 ? 1 : 0);
  return { maxTipos, maxEfeitos, maxCaracteristicas };
}

export function computeRadianciaStats(character: CharacterSheet) {
  const data = getRadianciaData(character);
  const level = Math.max(1, Number(character.level || 1));
  const tier = getRadianciaTier(level);

  const fonteObj = RADIANCIA_FONTES.find(f => f.name === data.fonte) || RADIANCIA_FONTES[0];
  const profObj = RADIANCIA_PROFISSOES.find(p => p.name === data.profissao);

  const fonteAttrs: CharacterAttributes = {
    forca: 0,
    destreza: 0,
    vigor: 0,
    intelecto: 0,
    carisma: 0,
    expressao: 0,
  };
  for (const [k, v] of Object.entries(fonteObj.mods)) {
    fonteAttrs[k as RadianciaAttrKey] += Number(v || 0);
  }
  if ('hasChoice' in fonteObj && fonteObj.hasChoice && data.inatoChoiceAttr) {
    fonteAttrs[data.inatoChoiceAttr] += 1;
  }

  const distributedAttrs: CharacterAttributes = {
    forca: Number(character.attributes?.forca || 0),
    destreza: Number(character.attributes?.destreza || 0),
    vigor: Number(character.attributes?.vigor || 0),
    intelecto: Number(character.attributes?.intelecto || 0),
    carisma: Number(character.attributes?.carisma || 0),
    expressao: Number(character.attributes?.expressao || 0),
  };

  const totalAttrs: CharacterAttributes = {
    forca: distributedAttrs.forca + fonteAttrs.forca,
    destreza: distributedAttrs.destreza + fonteAttrs.destreza,
    vigor: distributedAttrs.vigor + fonteAttrs.vigor,
    intelecto: distributedAttrs.intelecto + fonteAttrs.intelecto,
    carisma: distributedAttrs.carisma + fonteAttrs.carisma,
    expressao: distributedAttrs.expressao + fonteAttrs.expressao,
  };

  const attrDistributedSum = Object.values(distributedAttrs).reduce((s, n) => s + n, 0);
  const attrAvailable = 10 + Math.floor(level / 2);
  const attrMaxPerAttr = 4 + Math.floor(level / 6);

  // Fraturas auto-loss from Costela Partida and Nervo Queimado
  let fraturaPvAuto = 0;
  let fraturaPeAuto = 0;
  for (const f of data.fraturas) {
    if (f.recuperada) continue;
    const loss = Math.ceil(Math.max(1, Number(f.nivelAnotado || 1)) / 2);
    if (f.nome === 'Costela Partida') fraturaPvAuto += loss;
    if (f.nome === 'Nervo Queimado') fraturaPeAuto += loss;
  }
  const effectivePvFratura = fraturaPvAuto + Number(data.pvFratura || 0);
  const effectivePeFratura = fraturaPeAuto + Number(data.peFratura || 0);

  // Inventory defense
  const defesaItens = (data.itens || []).reduce((sum, item) => sum + Number(item.defesa || 0), 0);

  // Perícias
  const profSkills = new Set<string>(profObj ? [...profObj.skills] : []);
  const skillTraining = character.skillTraining || {};
  const skillManualBonus = data.skillBonus || {};

  const skills = RADIANCIA_SKILLS.map(def => {
    const base = Math.floor(def.formula(totalAttrs));
    const pt = Number(skillTraining[def.name] || 0);
    const profBonus = profSkills.has(def.name) ? 1 : 0;
    const manualBonus = Number(skillManualBonus[def.name] || 0);
    const total = base + pt + profBonus + manualBonus;
    return { name: def.name, base, pt, profBonus, manualBonus, total };
  });

  const skillMap = Object.fromEntries(skills.map(s => [s.name, s]));
  const ptDistributed = skills.reduce((s, sk) => s + sk.pt, 0);
  const ptAvailable =
    fonteObj.skBase * level +
    Math.ceil(totalAttrs.intelecto / 2) +
    (data.profissao === 'Nenhuma' ? 2 : 0) +
    Number(data.ptExtras || 0);
  const ptMaxPerSkill = 3 + Math.floor((2 * level) / 5);

  const hasTraco = (target: string) => {
    const tKey = normalizeTextKey(target);
    return data.tracos.some(t => normalizeTextKey(t.nome).includes(tKey));
  };

  // Status (rounding at the end, UP except where noted)
  const pvFormulaMax =
    Math.ceil(fonteObj.pvBase * level + (totalAttrs.vigor * 2 + totalAttrs.forca) / 3) +
    Number(data.pvTreino || 0) -
    Number(data.pvEsforco || 0) -
    effectivePvFratura;
  const pvMax = Math.max(1, pvFormulaMax + Number(data.pvBonus || 0));

  const peFormulaMax =
    Math.ceil(
      fonteObj.peBase * level +
        (totalAttrs.expressao * 7 + totalAttrs.carisma * 2 + totalAttrs.intelecto * 2 + totalAttrs.vigor) / 12
    ) +
    Number(data.peTreino || 0) -
    Number(data.peEsforco || 0) -
    effectivePeFratura;
  const peMax = Math.max(0, peFormulaMax + Number(data.peBonus || 0));
  const defense =
    Math.ceil(8 + totalAttrs.destreza + level / 3 + (totalAttrs.vigor * 2 + totalAttrs.forca) / 3) +
    defesaItens +
    Number(data.defesaBonus || 0);

  const atletismoTotal = skillMap['Atletismo']?.total ?? 0;
  const iniciativaTotal = skillMap['Iniciativa']?.total ?? 0;
  const movement = 6 + atletismoTotal + Number(data.movBonus || 0);

  const soulMarksMax = Math.max(0, 3 + Math.floor(totalAttrs.vigor / 2) + Number(data.marcasAlmaBonus || 0));
  const soulMarksState = character.soulTestsState || {};
  const soulMarksUsed = Array.from({ length: soulMarksMax }, (_, i) => (soulMarksState[i] ? 1 : 0)).reduce(
    (s: number, x) => s + x,
    0
  );

  const limiteGraus = 1 + Math.floor(level / 10) + Number(data.limiteGrausBonus || 0);
  const calibrationBonus = data.fonte === 'Portador de Artefato' || hasTraco('Calibrador') ? 1 : 0;
  const limiteCalibracao = limiteGraus + calibrationBonus + Number(data.limiteCalibracaoBonus || 0);

  const maxRespiros = hasTraco('Recuperação Rápida') ? 3 : 2;
  const respirosUsados = Number(data.respirosUsados || 0);

  // Essências & Vetores
  const maxEssencias = 2 + Math.floor(level / 15);
  const essenciaDistributed = data.essencias.reduce((s, e) => s + Number(e.valor || 0), 0);
  const essenciaAvailable = level + 4 + Number(data.essenciaTreino || 0);
  const essenciaCeil = 3 + Math.floor(level / 4);

  const vetorDistributed = Object.values(data.vetores).reduce((s, n) => s + Number(n || 0), 0);
  const vetorAvailable = 2 + Math.floor(level / 4) + Number(data.vetorTreino || 0);
  const vetorCeil = 1 + Math.floor(level / 8);

  // Traços e Talentos
  const tracosAvailable = 2 + Math.floor(level / 2) + Number(data.tracosTreino || 0);
  const talentosAvailable = 1 + Math.floor((level - 1) / 2) + Number(data.talentosTreino || 0);

  const pvCurrent = Number(character.stats?.pv?.current ?? pvMax);
  const peCurrent = Number(character.stats?.pm?.current ?? peMax);

  return {
    data,
    level,
    tier,
    fonteObj,
    profObj,
    fonteAttrs,
    distributedAttrs,
    totalAttrs,
    attrDistributedSum,
    attrAvailable,
    attrMaxPerAttr,
    fraturaPvAuto,
    fraturaPeAuto,
    effectivePvFratura,
    effectivePeFratura,
    defesaItens,
    pvFormulaMax,
    pvMax,
    pvCurrent,
    peFormulaMax,
    peMax,
    peCurrent,
    defense,
    movement,
    initiative: iniciativaTotal,
    soulMarksMax,
    soulMarksUsed,
    limiteGraus,
    limiteCalibracao,
    maxRespiros,
    respirosUsados,
    skills,
    ptDistributed,
    ptAvailable,
    ptMaxPerSkill,
    maxEssencias,
    essenciaDistributed,
    essenciaAvailable,
    essenciaCeil,
    vetorDistributed,
    vetorAvailable,
    vetorCeil,
    tracosAvailable,
    talentosAvailable,
  };
}
