import { PHANTOM_ORIGINS } from './constants';
import type {
  CharacterSheet,
  PhantomAttributes,
  PhantomBodyLocation,
  PhantomChromeSlot,
  PhantomOriginName,
  PhantomSignalSheetData,
} from './types';

export const PHANTOM_ATTRIBUTE_FIELDS: { key: keyof PhantomAttributes; label: string; short: string }[] = [
  { key: 'forca', label: 'Força', short: 'F' },
  { key: 'destreza', label: 'Destreza', short: 'D' },
  { key: 'vigor', label: 'Vigor', short: 'V' },
  { key: 'tecnica', label: 'Técnica', short: 'T' },
  { key: 'intelecto', label: 'Intelecto', short: 'I' },
  { key: 'moral', label: 'Moral', short: 'M' },
];

export const DEFAULT_PHANTOM_ATTRIBUTES: PhantomAttributes = {
  forca: 1,
  destreza: 1,
  vigor: 1,
  tecnica: 1,
  intelecto: 1,
  moral: 1,
};

export interface PhantomSkillDefinition {
  name: string;
  requiresTraining?: boolean;
  totalOffset?: number;
  floorZero?: boolean;
  formula: (a: PhantomAttributes) => number;
}

export const PHANTOM_SKILLS: PhantomSkillDefinition[] = [
  { name: 'Acrobacia', formula: a => ((a.destreza * 2) + a.forca) / 3 },
  { name: 'Adestramento', formula: a => (a.intelecto + a.moral + a.destreza) / 3 },
  { name: 'Atletismo', formula: a => ((a.forca * 2) + a.destreza) / 3 },
  { name: 'Atuação', formula: a => ((a.moral * 3) + a.intelecto) / 4 },
  { name: 'Blefe', formula: a => (a.intelecto + a.moral) / 2 },
  { name: 'Conhecimento', formula: a => ((a.intelecto * 4) + a.moral) / 5 },
  { name: 'Cultura', formula: a => ((a.intelecto * 2) + a.moral) / 3 },
  { name: 'Diplomacia', formula: a => (a.moral + a.intelecto) / 2 },
  { name: 'Direção', requiresTraining: true, formula: a => ((a.destreza * 3) + (a.tecnica * 2) + a.intelecto) / 6 },
  { name: 'Enganação', formula: a => ((a.moral * 2) + a.intelecto) / 3 },
  { name: 'Etiqueta', requiresTraining: true, formula: a => ((a.moral * 5) + (a.intelecto * 2)) / 7 },
  { name: 'Exploração', formula: a => (a.intelecto + a.destreza + a.vigor) / 3 },
  { name: 'Fortitude', formula: a => ((a.vigor * 5) + a.forca) / 6 },
  { name: 'Furtividade', formula: a => ((a.destreza * 2) + (a.moral * 2) + a.intelecto) / 5 },
  { name: 'Hacking', requiresTraining: true, formula: a => ((a.intelecto * 5) + (a.tecnica * 2) + a.moral) / 8 },
  { name: 'História', formula: a => ((a.intelecto * 5) + a.moral) / 6 },
  { name: 'Iniciativa', formula: a => ((a.destreza * 5) + (a.intelecto * 2)) / 7 },
  { name: 'Intimidação', formula: a => ((a.moral * 2) + (a.forca * 2) + a.vigor) / 5 },
  { name: 'Intuição', formula: a => ((a.moral * 2) + a.intelecto) / 3 },
  { name: 'Investigação', formula: a => a.intelecto },
  { name: 'Jogatina', formula: a => ((a.destreza * 2) + (a.intelecto * 2) + a.moral) / 5 },
  { name: 'Ladinagem', formula: a => ((a.destreza * 3) + a.tecnica + a.intelecto) / 5 },
  { name: 'Luta', totalOffset: -1, floorZero: true, formula: a => ((a.forca * 3) + (a.destreza * 2) + a.vigor + a.intelecto) / 7 },
  { name: 'Manha', formula: a => ((a.intelecto * 2) + (a.moral * 3)) / 5 },
  { name: 'Mecânica', requiresTraining: true, formula: a => ((a.tecnica * 4) + a.intelecto + a.forca) / 6 },
  { name: 'Medicina', requiresTraining: true, formula: a => ((a.intelecto * 2) + a.tecnica + a.destreza) / 4 },
  { name: 'Natureza', formula: a => ((a.intelecto * 3) + a.vigor + a.moral) / 5 },
  { name: 'Percepção', formula: a => ((a.intelecto * 5) + a.destreza) / 6 },
  { name: 'Pontaria', formula: a => ((a.destreza * 4) + a.moral + a.intelecto) / 6 },
  { name: 'Prestidigitação', totalOffset: -1, floorZero: true, formula: a => ((a.destreza * 4) + a.tecnica + a.intelecto) / 6 },
  { name: 'Química', requiresTraining: true, formula: a => ((a.intelecto * 3) + (a.tecnica * 2)) / 5 },
  { name: 'Reflexos', formula: a => ((a.destreza * 2) + a.intelecto) / 3 },
  { name: 'Religião', formula: a => (a.intelecto + a.moral) / 2 },
  { name: 'Sobrevivência', formula: a => ((a.vigor * 4) + a.forca + a.intelecto) / 6 },
  { name: 'Tática', formula: a => ((a.intelecto * 2) + a.moral) / 3 },
  { name: 'Vontade', formula: a => ((a.moral * 3) + (a.intelecto * 2) + a.vigor) / 6 },
];

export const PHANTOM_BODY_LOCATIONS: { location: PhantomBodyLocation; defaultSlots: number }[] = [
  { location: 'Córtex Frontal', defaultSlots: 3 },
  { location: 'Braços', defaultSlots: 2 },
  { location: 'Mãos', defaultSlots: 2 },
  { location: 'Olhos', defaultSlots: 2 },
  { location: 'Rosto', defaultSlots: 1 },
  { location: 'Esqueleto', defaultSlots: 3 },
  { location: 'Pele', defaultSlots: 3 },
  { location: 'Sistema Nervoso', defaultSlots: 3 },
  { location: 'Sistema Circulatório', defaultSlots: 3 },
  { location: 'Pernas', defaultSlots: 2 },
  { location: 'Cyberdeck', defaultSlots: 1 },
];

export const CHROME_CATEGORY_MIN_ATTR: Record<number, number> = {
  2: 4,
  3: 8,
  4: 13,
  5: 18,
};

export const CHROME_PENALTY_TIERS = [
  { min: 1, label: '1 a 5', text: '−2 em Vontade, Diplomacia, Etiqueta, Enganação, Blefe e Atuação' },
  { min: 6, label: '6 a 10', text: 'PV máximos −10%' },
  { min: 11, label: '11 a 15', text: 'Recarga de RAM −1' },
  { min: 16, label: '16 a 20', text: '2 desvantagens em todos os ataques' },
  { min: 21, label: '21 ou mais', text: 'episódios de dissociação' },
] as const;

export function makePhantomChromeSlot(
  location: PhantomBodyLocation,
  isExtra = false,
): PhantomChromeSlot {
  return {
    id: crypto.randomUUID(),
    location,
    name: '',
    category: 0,
    isBasic: false,
    keyAttribute: location === 'Cyberdeck' ? 'intelecto' : 'vigor',
    customKeyAttrName: '',
    customKeyAttrValue: 1,
    mode: 'Passivo',
    actionType: 'Passiva',
    ram: '0',
    effect: '',
    isExtra,
  };
}

export function createDefaultPhantomChromeSlots(): PhantomChromeSlot[] {
  const slots: PhantomChromeSlot[] = [];
  for (const { location, defaultSlots } of PHANTOM_BODY_LOCATIONS) {
    for (let i = 0; i < defaultSlots; i++) {
      slots.push(makePhantomChromeSlot(location, false));
    }
  }
  return slots;
}

export function createDefaultPhantomSignalData(): PhantomSignalSheetData {
  return {
    origin: '',
    originBasePV: 10,
    originBaseRAM: 1,
    freeOriginAbilityName: '',
    freeOriginAbilityDescription: '',
    originBudgetSpentManual: null,
    originBudgetTotalManual: null,
    originAttrBought: 0,
    originRamBought: 0,
    originPvPurchases: 0,
    originPtBought: 0,
    originEddiesPurchases: 0,
    originAbilities: [],
    complications: [],
    fragileBody: false,
    unstableMind: false,
    attributes: { ...DEFAULT_PHANTOM_ATTRIBUTES },
    pvCurrent: undefined,
    pvTrainVitality: 0,
    pvBonus: 0,
    ramChips: undefined,
    ramBonus: 0,
    ramRechargeBonus: 0,
    defenseBonus: 0,
    netDefenseBonus: 0,
    movementBonus: 0,
    chromeCapacityBonus: 0,
    extraPT: 0,
    skills: {},
    abilitiesChosenManual: null,
    abilitiesAvailableManual: null,
    abilities: [],
    advantages: [],
    talents: [],
    psychosisMarks: [false, false, false, false, false],
    chromeSlots: createDefaultPhantomChromeSlots(),
    extraHackSlots: 0,
    hackDCBonus: 0,
    cyberdeckCategoryOverride: null,
    installedHacks: [],
    hackLibrary: [],
    daemons: [],
    eddies: 0,
    inventory: [],
    weapons: [],
    armor: { name: '', category: 1, bonus: '' },
    consumables: [],
    drones: [],
    vehicles: [],
  };
}

export function normalizePhantomAttributes(attrs?: Partial<PhantomAttributes>): PhantomAttributes {
  return {
    forca: attrs?.forca ?? 1,
    destreza: attrs?.destreza ?? 1,
    vigor: attrs?.vigor ?? 1,
    tecnica: attrs?.tecnica ?? 1,
    intelecto: attrs?.intelecto ?? 1,
    moral: attrs?.moral ?? 1,
  };
}

export function calcPhantomTrainingBonus(pt: number): number {
  if (!Number.isFinite(pt) || pt <= 0) return 0;
  return 1 + Math.ceil(pt / 3);
}

export function findPhantomOriginPreset(origin?: PhantomOriginName | string) {
  return PHANTOM_ORIGINS.find(item => item.name === origin);
}

export function syncRamChipsToMax(chips: boolean[] | undefined, ramMax: number): boolean[] {
  const safeMax = Math.max(0, Math.round(ramMax));
  const current = Array.isArray(chips) ? chips : [];
  if (current.length === safeMax) return current;
  if (current.length > safeMax) return current.slice(0, safeMax);
  return [...current, ...Array.from({ length: safeMax - current.length }, () => true)];
}

export function computePhantomSignalStats(character: CharacterSheet) {
  const data = character.supplementData?.phantomSignal || {};
  const attrs = normalizePhantomAttributes(data.attributes);
  const level = Number.isFinite(character.level) ? character.level : 1;

  const preset = findPhantomOriginPreset(data.origin || character.origin);
  const originBasePV = data.originBasePV ?? preset?.basePV ?? 10;
  const originBaseRAM = data.originBaseRAM ?? preset?.baseRAM ?? 1;

  const originAttrBought = Number(data.originAttrBought) || 0;
  const originRamBought = Number(data.originRamBought) || 0;
  const originPvPurchases = Number(data.originPvPurchases) || 0;
  const originPtBought = Number(data.originPtBought) || 0;
  const originEddiesPurchases = Number(data.originEddiesPurchases) || 0;

  const purchasedAbilitiesCost = (data.originAbilities || []).reduce(
    (sum, entry) => sum + (Number(entry.cost) || 0),
    0,
  );
  const complicationsBonus = (data.complications || []).reduce(
    (sum, entry) => sum + (Number(entry.value) || 0),
    0,
  );
  const originSpentCalc =
    (originAttrBought * 4) +
    (originRamBought * 3) +
    originPvPurchases +
    originPtBought +
    originEddiesPurchases +
    purchasedAbilitiesCost;
  const originTotalCalc = 20 + complicationsBonus;
  const originBudgetSpent =
    data.originBudgetSpentManual !== null && data.originBudgetSpentManual !== undefined
      ? data.originBudgetSpentManual
      : originSpentCalc;
  const originBudgetTotal =
    data.originBudgetTotalManual !== null && data.originBudgetTotalManual !== undefined
      ? data.originBudgetTotalManual
      : originTotalCalc;

  const attributePointsDistributed =
    (attrs.forca - 1) +
    (attrs.destreza - 1) +
    (attrs.vigor - 1) +
    (attrs.tecnica - 1) +
    (attrs.intelecto - 1) +
    (attrs.moral - 1);
  const attributePointsAvailable = 5 + originAttrBought + Math.floor(level / 2);

  const skillEntries = data.skills || {};
  const computedSkills = PHANTOM_SKILLS.map(skill => {
    const entry = skillEntries[skill.name] || { pt: 0, manualBonus: 0 };
    const pt = Number(entry.pt) || 0;
    const manualBonus = Number(entry.manualBonus) || 0;
    const base = Math.ceil(skill.formula(attrs) / 2);
    const training = calcPhantomTrainingBonus(pt);
    const rawTotal = base + training + manualBonus + (skill.totalOffset || 0);
    const total = skill.floorZero ? Math.max(0, rawTotal) : rawTotal;
    return {
      name: skill.name,
      requiresTraining: Boolean(skill.requiresTraining),
      totalOffset: skill.totalOffset || 0,
      base,
      pt,
      training,
      manualBonus,
      total,
    };
  });

  const skillsByName = Object.fromEntries(computedSkills.map(skill => [skill.name, skill]));
  const ptDistributed = computedSkills.reduce((sum, skill) => sum + skill.pt, 0);
  const ptAvailable =
    Math.ceil(((attrs.intelecto * 4) + (attrs.tecnica * 3)) / 7) +
    originPtBought +
    (Number(data.extraPT) || 0);

  const pvFromOrigin = originPvPurchases * 2;
  const pvMax =
    originBasePV +
    Math.ceil(((attrs.vigor * 4) + (attrs.forca * 2) + level) / 6) +
    pvFromOrigin +
    (Number(data.pvTrainVitality) || 0) +
    (Number(data.pvBonus) || 0) -
    (data.fragileBody ? 4 : 0);

  const ramMax =
    originBaseRAM +
    Math.ceil(((attrs.intelecto * 7) + (attrs.tecnica * 5) + level) / 12) +
    originRamBought +
    (Number(data.ramBonus) || 0);

  const ramRecharge = 1 + (Number(data.ramRechargeBonus) || 0);
  const defense =
    7 +
    Math.ceil(((attrs.destreza * 6) + (attrs.vigor * 4) + (attrs.forca * 3) + level) / 14) +
    (Number(data.defenseBonus) || 0);
  const netDefense =
    7 +
    Math.ceil(((attrs.intelecto * 6) + (attrs.moral * 4) + (attrs.tecnica * 3) + level) / 14) +
    (Number(data.netDefenseBonus) || 0);
  const atletismoTotal = skillsByName['Atletismo']?.total ?? 0;
  const movement = 6 + atletismoTotal + (Number(data.movementBonus) || 0);
  const chromeCapacity =
    4 +
    Math.ceil(((attrs.vigor * 5) + (attrs.tecnica * 4) + attrs.forca + (attrs.intelecto * 2) + level) / 12) +
    (Number(data.chromeCapacityBonus) || 0) -
    (data.unstableMind ? 3 : 0);

  const ramChips = syncRamChipsToMax(data.ramChips, ramMax);
  const ramCurrent = ramChips.filter(Boolean).length;
  const pvCurrent = data.pvCurrent ?? pvMax;

  const chromeSlots = data.chromeSlots && data.chromeSlots.length > 0
    ? data.chromeSlots
    : createDefaultPhantomChromeSlots();
  const chromeLoad = chromeSlots.reduce((sum, slot) => {
    const category = Math.max(0, Number(slot.category) || 0);
    if (category <= 0 || slot.isBasic) return sum;
    return sum + (2 * category);
  }, 0);
  const chromeExcess = Math.max(0, chromeLoad - chromeCapacity);
  const cyberpsychosisDC = 10 + chromeExcess;
  const activePenaltyTiers = chromeExcess > 0
    ? CHROME_PENALTY_TIERS.filter(tier => chromeExcess >= tier.min)
    : [];

  const detectedCyberdeckCat = chromeSlots
    .filter(slot => slot.location === 'Cyberdeck' && (Number(slot.category) || 0) > 0)
    .reduce((max, slot) => Math.max(max, Number(slot.category) || 0), 0);
  const cyberdeckCategory =
    data.cyberdeckCategoryOverride !== null && data.cyberdeckCategoryOverride !== undefined
      ? Math.max(0, Number(data.cyberdeckCategoryOverride) || 0)
      : detectedCyberdeckCat;

  const hackSlotLookup: Record<number, number> = { 0: 0, 1: 3, 2: 4, 3: 5, 4: 6, 5: 8 };
  const baseHackSlots = cyberdeckCategory >= 5 ? 8 : (hackSlotLookup[cyberdeckCategory] ?? 0);
  const totalHackSlots = baseHackSlots + (Number(data.extraHackSlots) || 0);
  const sustainedHacks = cyberdeckCategory <= 0 ? 0 : cyberdeckCategory <= 2 ? 1 : cyberdeckCategory <= 4 ? 2 : 3;
  const hackDC = 10 + (cyberdeckCategory * 2) + (Number(data.hackDCBonus) || 0);
  const maxDaemons = cyberdeckCategory > 0 ? cyberdeckCategory : 1;

  const abilitiesChosen =
    data.abilitiesChosenManual !== null && data.abilitiesChosenManual !== undefined
      ? data.abilitiesChosenManual
      : (data.abilities || []).length;
  const abilitiesAvailableCalc = 2 + Math.floor((Math.max(1, level) - 1) / 2);
  const abilitiesAvailable =
    data.abilitiesAvailableManual !== null && data.abilitiesAvailableManual !== undefined
      ? data.abilitiesAvailableManual
      : abilitiesAvailableCalc;

  return {
    data,
    attrs,
    level,
    originBasePV,
    originBaseRAM,
    originBudgetSpent,
    originBudgetTotal,
    originSpentCalc,
    originTotalCalc,
    attributePointsDistributed,
    attributePointsAvailable,
    computedSkills,
    skillsByName,
    ptDistributed,
    ptAvailable,
    pvMax,
    pvCurrent,
    ramMax,
    ramChips,
    ramCurrent,
    ramRecharge,
    defense,
    netDefense,
    movement,
    chromeCapacity,
    chromeLoad,
    chromeExcess,
    cyberpsychosisDC,
    activePenaltyTiers,
    cyberdeckCategory,
    baseHackSlots,
    totalHackSlots,
    sustainedHacks,
    hackDC,
    maxDaemons,
    abilitiesChosen,
    abilitiesAvailable,
    abilitiesAvailableCalc,
  };
}
