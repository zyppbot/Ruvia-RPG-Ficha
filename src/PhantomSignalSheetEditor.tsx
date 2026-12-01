import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Cpu,
  Download,
  HelpCircle,
  Layers,
  Plus,
  Radio,
  RotateCcw,
  Share2,
  Shield,
  Sparkles,
  Trash2,
  Upload,
  Wifi,
  Wrench,
  Zap,
} from 'lucide-react';
import { PHANTOM_ORIGINS } from './constants';
import { OficinaCodeBar } from './OficinaCodeBar';
import {
  CHROME_CATEGORY_MIN_ATTR,
  PHANTOM_ATTRIBUTE_FIELDS,
  PHANTOM_BODY_LOCATIONS,
  computePhantomSignalStats,
  createDefaultPhantomChromeSlots,
  findPhantomOriginPreset,
  makePhantomChromeSlot,
  syncRamChipsToMax,
} from './phantomSignalMath';
import type {
  CharacterSheet,
  PhantomAbility,
  PhantomAdvantage,
  PhantomAttributes,
  PhantomBodyLocation,
  PhantomChromeSlot,
  PhantomComplication,
  PhantomConsumable,
  PhantomDaemon,
  PhantomDrone,
  PhantomHack,
  PhantomInventoryItem,
  PhantomItemCategory,
  PhantomOriginAbility,
  PhantomOriginName,
  PhantomSignalSheetData,
  PhantomTalent,
  PhantomVehicle,
  PhantomVehicleMod,
  PhantomWeapon,
} from './types';

type PhantomTab =
  | 'Personagem'
  | 'Origem'
  | 'Habilidades e Vantagens'
  | 'Cromo'
  | 'Netrunning'
  | 'Equipamento';

const TABS: PhantomTab[] = [
  'Personagem',
  'Origem',
  'Habilidades e Vantagens',
  'Cromo',
  'Netrunning',
  'Equipamento',
];

const CATEGORIES: PhantomItemCategory[] = [1, 2, 3, 4, 5];

const FIELD_CLASS =
  'phantom-field w-full rounded-sm border px-3 py-2 text-sm leading-snug outline-none transition';
const LABEL_CLASS =
  'flex min-w-0 flex-col gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#ff7c73]';
const PANEL_CLASS = 'phantom-panel rounded-sm p-4 sm:p-6';
const SUBPANEL_CLASS = 'phantom-subpanel rounded-sm p-3.5 sm:p-4';

const ATTRIBUTE_INFO: Record<
  keyof PhantomAttributes,
  {
    subtitle: string;
    description: string;
    affects: string[];
  }
> = {
  forca: {
    subtitle: 'Potência Física & Combate Direto',
    description:
      'Determina força bruta, dano corpo a corpo e resistência estrutural em combate de curta distância.',
    affects: ['PV máximos', 'Defesa', 'Capacidade de cromo', 'Atletismo, Luta e Intimidação'],
  },
  destreza: {
    subtitle: 'Reflexos, Mira & Agilidade',
    description:
      'Governa coordenação motora, velocidade de reação, esquiva em tiroteios e precisão com armas.',
    affects: ['Defesa', 'Iniciativa, Pontaria, Acrobacia e Reflexos', 'Direção e Furtividade'],
  },
  vigor: {
    subtitle: 'Constituição & Tolerância ao Cromo',
    description:
      'Mede fôlego, robustez biológica e quanto cibernético o corpo suporta antes da ciberpsicose.',
    affects: ['PV máximos', 'Capacidade de cromo', 'Defesa', 'Fortitude e Sobrevivência'],
  },
  tecnica: {
    subtitle: 'Engenharia, Hardware & Sistemas',
    description:
      'Representa domínio de implantes, manutenção de equipamentos, eletrônica, armas e interfaces.',
    affects: ['RAM máxima', 'Defesa de Rede', 'Capacidade de cromo', 'Mecânica, Direção e Química'],
  },
  intelecto: {
    subtitle: 'Netrunning, Memória & Análise',
    description:
      'Alimenta arquitetura neural, capacidade de processamento do cyberdeck, investigação e tática.',
    affects: ['RAM máxima', 'Defesa de Rede', 'PT disponíveis', 'Hacking, Investigação e Percepção'],
  },
  moral: {
    subtitle: 'Postura, Sangue Frio & Presença',
    description:
      'Define compostura sob fogo cruzado, leitura social, manipulação nas ruas e resistência mental.',
    affects: ['Defesa de Rede', 'Vontade, Blefe, Diplomacia e Etiqueta', 'Manha e Intimidação'],
  },
};

function patchById<T extends { id: string }>(
  list: T[] | undefined,
  id: string,
  updates: Partial<T>,
): T[] {
  return (list || []).map(item => (item.id === id ? { ...item, ...updates } : item));
}

export function PhantomSignalSvgIcon({ className = 'size-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 12h3l2.1-5.5L12.4 17l2.5-7.5L16.8 12H20"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="2.5"
        y="3.5"
        width="19"
        height="17"
        rx="2"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.3"
      />
    </svg>
  );
}

function AttributeHexIcon({ attrKey, active }: { attrKey: keyof PhantomAttributes; active: boolean }) {
  const stroke = active ? '#4be7ff' : '#ff6b62';
  switch (attrKey) {
    case 'forca':
      return (
        <svg viewBox="0 0 32 32" className="size-7" fill="none" aria-hidden="true">
          <polygon points="16,3 27,9.5 27,22.5 16,29 5,22.5 5,9.5" stroke={stroke} strokeWidth="1.6" />
          <path d="M12 14v-3h2v2h2v-2h2v2h2v5c0 2-1.5 3.5-4 3.5s-4-1.5-4-3.5v-4Z" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case 'destreza':
      return (
        <svg viewBox="0 0 32 32" className="size-7" fill="none" aria-hidden="true">
          <polygon points="16,3 27,9.5 27,22.5 16,29 5,22.5 5,9.5" stroke={stroke} strokeWidth="1.6" />
          <circle cx="16" cy="16" r="5.5" stroke={stroke} strokeWidth="1.5" strokeDasharray="4 2" />
          <circle cx="16" cy="16" r="2" fill={stroke} />
        </svg>
      );
    case 'tecnica':
      return (
        <svg viewBox="0 0 32 32" className="size-7" fill="none" aria-hidden="true">
          <polygon points="16,3 27,9.5 27,22.5 16,29 5,22.5 5,9.5" stroke={stroke} strokeWidth="1.6" />
          <path d="M13 11a4 4 0 0 0 5.4 5.4l3.1 3.1-1.5 1.5-3.1-3.1A4 4 0 0 1 11.5 12.5L14 15l1.5-1.5L13 11Z" stroke={stroke} strokeWidth="1.3" />
        </svg>
      );
    case 'intelecto':
      return (
        <svg viewBox="0 0 32 32" className="size-7" fill="none" aria-hidden="true">
          <path d="M10 9H8v14h2M22 9h2v14h-2" stroke={stroke} strokeWidth="1.6" strokeLinecap="square" />
          <rect x="12.5" y="11" width="7" height="10" rx="1" stroke={stroke} strokeWidth="1.4" />
          <path d="M16 7v4M16 21v4M10.5 16h2M19.5 16h2" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case 'moral':
      return (
        <svg viewBox="0 0 32 32" className="size-7" fill="none" aria-hidden="true">
          <polygon points="16,3 27,9.5 27,22.5 16,29 5,22.5 5,9.5" stroke={stroke} strokeWidth="1.6" />
          <circle cx="16" cy="16" r="5.5" stroke={stroke} strokeWidth="1.4" />
          <path d="M16 10.5a2.75 2.75 0 0 1 0 5.5 2.75 2.75 0 0 0 0 5.5" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case 'vigor':
    default:
      return (
        <svg viewBox="0 0 32 32" className="size-7" fill="none" aria-hidden="true">
          <polygon points="16,3 27,9.5 27,22.5 16,29 5,22.5 5,9.5" stroke={stroke} strokeWidth="1.6" />
          <path d="M10 16h3l1.8-4 2.6 8 1.8-4H22" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

function RamChipIcon({ available }: { available: boolean }) {
  const color = available ? '#3FA9FF' : '#FF4D4D';
  return (
    <svg viewBox="0 0 28 36" className="h-8 w-6 shrink-0" aria-hidden="true">
      <rect
        x="4"
        y="3"
        width="20"
        height="25"
        rx="2.5"
        fill={available ? 'rgba(63, 169, 255, 0.16)' : 'rgba(255, 77, 77, 0.16)'}
        stroke={color}
        strokeWidth="1.8"
      />
      <rect x="8" y="8" width="12" height="12" rx="1" stroke={color} strokeOpacity="0.7" strokeWidth="1.2" />
      <path d="M8 28v5M12 28v5M16 28v5M20 28v5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function LimitHint({ text, active = true }: { text: string; active?: boolean }) {
  if (!active) return null;
  return (
    <span
      title={text}
      className="group relative inline-flex cursor-help items-center gap-1 rounded-sm border border-[#ff2e93]/50 bg-[#ff2e93]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#ff93c7]"
    >
      <AlertTriangle size={11} className="shrink-0" />
      <span className="hidden sm:inline">{text}</span>
      <span className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-1.5 hidden w-56 -translate-x-1/2 rounded-sm border border-[#ff2e93]/60 bg-[#12070c] px-2.5 py-1.5 text-[11px] font-normal normal-case leading-snug text-[#ffd6eb] shadow-xl group-hover:block sm:group-hover:hidden">
        {text}
      </span>
    </span>
  );
}

function SectionHeading({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#e03c3c]/30 pb-3">
      <h2 className="phantom-font-display text-lg font-semibold uppercase tracking-wider text-[#ff6d63] sm:text-xl">
        {children}
      </h2>
      {action}
    </div>
  );
}

function AddBtn({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-sm border border-[#4be7ff]/45 bg-[#4be7ff]/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-[#7bf0ff] transition hover:border-[#4be7ff] hover:bg-[#4be7ff]/20"
    >
      <Plus size={14} /> {children}
    </button>
  );
}

function RemoveBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="rounded-sm p-2 text-[#ff6b62] transition hover:bg-[#e03c3c]/20 hover:text-[#ff9c96]"
    >
      <Trash2 size={15} />
    </button>
  );
}

function CategorySelect({
  label = 'Categoria',
  value,
  onChange,
}: {
  label?: string;
  value: PhantomItemCategory;
  onChange: (value: PhantomItemCategory) => void;
}) {
  return (
    <label className={LABEL_CLASS}>
      {label}
      <select
        value={value}
        onChange={event => onChange(Number(event.target.value) as PhantomItemCategory)}
        className={FIELD_CLASS}
      >
        {CATEGORIES.map(cat => (
          <option key={cat} value={cat}>
            Cat. {cat}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function PhantomSignalSheetEditor({
  character,
  onChange,
  onBack,
  onSave,
  onLoad,
  onShare,
  isShared,
}: {
  character: CharacterSheet;
  onChange: (updates: Partial<CharacterSheet>) => void;
  onBack: () => void;
  onSave: () => void;
  onLoad: () => void;
  onShare?: () => void;
  isShared?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<PhantomTab>('Personagem');
  const [selectedAttr, setSelectedAttr] = useState<keyof PhantomAttributes>('forca');
  const [originHelpOpen, setOriginHelpOpen] = useState(false);
  const [ramSpendInput, setRamSpendInput] = useState('1');

  const computed = computePhantomSignalStats(character);
  const {
    data,
    attrs,
    level,
    originBasePV,
    originBaseRAM,
    originBudgetSpent,
    originBudgetTotal,
    attributePointsDistributed,
    attributePointsAvailable,
    computedSkills,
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
    totalHackSlots,
    sustainedHacks,
    hackDC,
    maxDaemons,
    abilitiesChosen,
    abilitiesAvailable,
  } = computed;

  const updateData = (updates: Partial<PhantomSignalSheetData>, rootUpdates?: Partial<CharacterSheet>) => {
    const nextData: PhantomSignalSheetData = {
      ...data,
      ...updates,
    };
    onChange({
      ...rootUpdates,
      supplementData: {
        ...(character.supplementData || {}),
        phantomSignal: nextData,
      },
    });
  };

  useEffect(() => {
    const currentStats = character.stats;
    if (
      currentStats.pv.current !== pvCurrent ||
      currentStats.pv.max !== pvMax ||
      currentStats.pm.current !== ramCurrent ||
      currentStats.pm.max !== ramMax
    ) {
      onChange({
        stats: {
          pv: { current: pvCurrent, max: pvMax },
          pm: { current: ramCurrent, max: ramMax },
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pvCurrent, pvMax, ramCurrent, ramMax]);

  const handleSelectOrigin = (originName: PhantomOriginName) => {
    const preset = findPhantomOriginPreset(originName);
    if (!preset) {
      updateData({ origin: '' }, { origin: '' });
      return;
    }
    updateData(
      {
        origin: preset.name,
        originBasePV: preset.basePV,
        originBaseRAM: preset.baseRAM,
        eddies: preset.eddies + (Number(data.originEddiesPurchases) || 0) * 100,
        freeOriginAbilityName: preset.abilityName,
      },
      { origin: preset.name },
    );
  };

  const handleAttrChange = (key: keyof PhantomAttributes, raw: string) => {
    const value = raw === '' ? 0 : Number(raw);
    updateData({ attributes: { ...attrs, [key]: Number.isFinite(value) ? value : 1 } });
  };

  const handleSkillChange = (skillName: string, field: 'pt' | 'manualBonus', value: number) => {
    const existing = data.skills?.[skillName] || { pt: 0, manualBonus: 0 };
    updateData({
      skills: {
        ...(data.skills || {}),
        [skillName]: {
          ...existing,
          [field]: Number.isFinite(value) ? value : 0,
        },
      },
    });
  };

  const toggleRamChip = (index: number) => {
    const next = [...syncRamChipsToMax(data.ramChips, ramMax)];
    next[index] = !next[index];
    updateData({ ramChips: next });
  };

  const spendRam = () => {
    const amount = Math.max(0, Math.floor(Number(ramSpendInput) || 0));
    if (amount <= 0) return;
    const next = [...syncRamChipsToMax(data.ramChips, ramMax)];
    let remaining = amount;
    for (let i = next.length - 1; i >= 0 && remaining > 0; i--) {
      if (next[i]) {
        next[i] = false;
        remaining--;
      }
    }
    updateData({ ramChips: next });
  };

  const rechargeRam = () => {
    const amount = Math.max(0, ramRecharge);
    if (amount <= 0) return;
    const next = [...syncRamChipsToMax(data.ramChips, ramMax)];
    let remaining = amount;
    for (let i = 0; i < next.length && remaining > 0; i++) {
      if (!next[i]) {
        next[i] = true;
        remaining--;
      }
    }
    updateData({ ramChips: next });
  };

  const endSceneRam = () => {
    updateData({ ramChips: Array.from({ length: Math.max(0, ramMax) }, () => true) });
  };

  const updateOriginEddiesPurchases = (nextCount: number) => {
    const prevCount = Number(data.originEddiesPurchases) || 0;
    const delta = nextCount - prevCount;
    const currentEddies = Number(data.eddies) || 0;
    updateData({
      originEddiesPurchases: nextCount,
      eddies: Math.max(0, currentEddies + delta * 100),
    });
  };

  const chromeSlots =
    data.chromeSlots && data.chromeSlots.length > 0
      ? data.chromeSlots
      : createDefaultPhantomChromeSlots();

  const updateChromeSlot = (id: string, updates: Partial<PhantomChromeSlot>) => {
    updateData({ chromeSlots: patchById(chromeSlots, id, updates) });
  };

  const addExtraChromeSlot = (location: PhantomBodyLocation) => {
    updateData({ chromeSlots: [...chromeSlots, makePhantomChromeSlot(location, true)] });
  };

  const removeChromeSlot = (id: string) => {
    updateData({ chromeSlots: chromeSlots.filter(slot => slot.id !== id) });
  };

  const installedHacks = data.installedHacks || [];
  const hackLibrary = data.hackLibrary || [];
  const daemons = data.daemons || [];
  const psychosisMarks =
    Array.isArray(data.psychosisMarks) && data.psychosisMarks.length === 5
      ? data.psychosisMarks
      : [false, false, false, false, false];
  const psychosisCount = psychosisMarks.filter(Boolean).length;

  const installHackFromLibrary = (hack: PhantomHack) => {
    const cloned: PhantomHack = { ...hack, id: crypto.randomUUID() };
    updateData({ installedHacks: [...installedHacks, cloned] });
  };

  const renderAttributeHexNode = (
    attrKey: keyof PhantomAttributes,
    positionClass = '',
  ) => {
    const field = PHANTOM_ATTRIBUTE_FIELDS.find(item => item.key === attrKey)!;
    const val = attrs[attrKey];
    const isSelected = selectedAttr === attrKey;
    const overCap = val > 25;

    return (
      <div key={attrKey} className={`phantom-hex-wrap ${positionClass}`}>
        <div
          role="button"
          tabIndex={0}
          onClick={() => setSelectedAttr(attrKey)}
          onMouseEnter={() => setSelectedAttr(attrKey)}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              setSelectedAttr(attrKey);
            }
          }}
          className={`phantom-hex-node flex h-[116px] w-[140px] cursor-pointer flex-col items-center justify-between px-3 py-3 text-center select-none ${
            isSelected
              ? 'bg-gradient-to-b from-[#163847]/95 via-[#112430]/95 to-[#180c14]/95 ring-2 ring-[#4be7ff]'
              : 'bg-gradient-to-b from-[#2f1119]/95 via-[#220b12]/95 to-[#14070c]/95'
          }`}
          style={{
            boxShadow: isSelected
              ? 'inset 0 0 0 2px #4be7ff, inset 0 0 22px rgba(75,231,255,0.22)'
              : overCap
                ? 'inset 0 0 0 1.5px #ff2e93'
                : 'inset 0 0 0 1.5px rgba(224, 60, 60, 0.55)',
          }}
        >
          <span
            className={`phantom-font-display text-[11px] font-bold uppercase tracking-[0.14em] ${
              isSelected ? 'text-[#7bf0ff]' : 'text-[#7be6f7]/80'
            }`}
          >
            {field.label}
          </span>

          <div className="flex items-center gap-2">
            <AttributeHexIcon attrKey={attrKey} active={isSelected} />
            <input
              type="number"
              aria-label={field.label}
              value={val}
              onClick={event => event.stopPropagation()}
              onChange={event => handleAttrChange(attrKey, event.target.value)}
              className="phantom-mono w-11 rounded-sm border border-white/10 bg-black/40 py-0.5 text-center text-lg font-bold text-[#eaf0f6] outline-none focus:border-[#4be7ff]"
            />
          </div>

          <div className="flex items-center gap-1.5" onClick={event => event.stopPropagation()}>
            <button
              type="button"
              aria-label={`Diminuir ${field.label}`}
              onClick={() => {
                setSelectedAttr(attrKey);
                handleAttrChange(attrKey, String(val - 1));
              }}
              className="grid size-5 place-items-center rounded-sm border border-[#e03c3c]/45 bg-black/40 text-xs font-bold text-[#ff8b83] hover:border-[#4be7ff] hover:text-[#4be7ff]"
            >
              −
            </button>
            <button
              type="button"
              aria-label={`Aumentar ${field.label}`}
              onClick={() => {
                setSelectedAttr(attrKey);
                handleAttrChange(attrKey, String(val + 1));
              }}
              className="grid size-5 place-items-center rounded-sm border border-[#e03c3c]/45 bg-black/40 text-xs font-bold text-[#ff8b83] hover:border-[#4be7ff] hover:text-[#4be7ff]"
            >
              +
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderAttributesHub = () => {
    const info = ATTRIBUTE_INFO[selectedAttr];
    const selectedField = PHANTOM_ATTRIBUTE_FIELDS.find(f => f.key === selectedAttr)!;
    const selectedVal = attrs[selectedAttr];
    const overPoints = attributePointsDistributed > attributePointsAvailable;

    return (
      <section className={PANEL_CLASS}>
        <SectionHeading
          action={
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`phantom-mono inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-bold ${
                  overPoints
                    ? 'border-[#ff2e93]/60 bg-[#ff2e93]/15 text-[#ff93c7]'
                    : 'border-[#4be7ff]/45 bg-[#4be7ff]/10 text-[#66ecff]'
                }`}
              >
                Pontos de atributo: {attributePointsDistributed} / {attributePointsAvailable}
              </span>
              <LimitHint text="Acima dos pontos disponíveis" active={overPoints} />
            </div>
          }
        >
          Atributos Neurais
        </SectionHeading>

        <div className="grid gap-6 xl:grid-cols-[190px_minmax(0,1fr)_270px] xl:items-center">
          {/* Coluna esquerda HUD estilo CP2077 */}
          <div className="flex flex-col gap-3">
            <div className="rounded-sm border border-[#4be7ff]/35 bg-[#0e1922]/75 px-3 py-2.5">
              <div className="flex items-center gap-2 text-[#4be7ff]">
                <span className="phantom-mono grid size-6 place-items-center border border-[#4be7ff]/60 bg-[#4be7ff]/15 text-xs font-bold">
                  +
                </span>
                <span className="phantom-mono text-lg font-bold">
                  {Math.max(0, attributePointsAvailable - attributePointsDistributed)}
                </span>
              </div>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[#90dce8]">
                Pontos de atributo livres
              </p>
              <p className="phantom-mono text-[10px] text-[#78879d]">
                Usados: {attributePointsDistributed} / {attributePointsAvailable}
              </p>
            </div>

            <div className="rounded-sm border border-[#f6b82d]/40 bg-[#1f160b]/75 px-3 py-2.5">
              <div className="flex items-center gap-2 text-[#f6b82d]">
                <span className="phantom-mono grid size-6 place-items-center border border-[#f6b82d]/60 bg-[#f6b82d]/15 text-xs font-bold">
                  +
                </span>
                <span className="phantom-mono text-lg font-bold">
                  {Math.max(0, ptAvailable - ptDistributed)}
                </span>
              </div>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[#f8d070]">
                PT de perícia livres
              </p>
              <p className="phantom-mono text-[10px] text-[#9b8d69]">
                Usados: {ptDistributed} / {ptAvailable}
              </p>
            </div>

            <p className="text-[11px] leading-relaxed text-[#9cb0c4]">
              Máximo de 25 em qualquer atributo. Todos começam em 1.
            </p>
          </div>

          {/* Hub Hexagonal Radial (Desktop md+) + Grade Responsiva (< md) */}
          <div className="flex flex-col items-center justify-center">
            {/* Desktop Radial Ring */}
            <div className="relative hidden h-[400px] w-[460px] max-w-full md:block">
              {/* Circuit trace lines connecting all 6 hex positions to central diamond */}
              <svg
                viewBox="0 0 460 400"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <g strokeWidth="3" fill="none">
                  {/* Destreza (top: 230, 58) */}
                  <path
                    d="M230 116 L230 144"
                    stroke={selectedAttr === 'destreza' ? '#4be7ff' : 'rgba(224,60,60,0.45)'}
                  />
                  {/* Forca (top-left: 76, 130) */}
                  <path
                    d="M140 132 L180 164 L196 182"
                    stroke={selectedAttr === 'forca' ? '#4be7ff' : 'rgba(224,60,60,0.45)'}
                  />
                  {/* Tecnica (top-right: 384, 130) */}
                  <path
                    d="M320 132 L280 164 L264 182"
                    stroke={selectedAttr === 'tecnica' ? '#4be7ff' : 'rgba(224,60,60,0.45)'}
                  />
                  {/* Intelecto (bottom-left: 76, 270) */}
                  <path
                    d="M140 268 L180 236 L196 218"
                    stroke={selectedAttr === 'intelecto' ? '#4be7ff' : 'rgba(224,60,60,0.45)'}
                  />
                  {/* Moral (bottom-right: 384, 270) */}
                  <path
                    d="M320 268 L280 236 L264 218"
                    stroke={selectedAttr === 'moral' ? '#4be7ff' : 'rgba(224,60,60,0.45)'}
                  />
                  {/* Vigor (bottom: 230, 342) */}
                  <path
                    d="M230 284 L230 256"
                    stroke={selectedAttr === 'vigor' ? '#4be7ff' : 'rgba(224,60,60,0.45)'}
                  />
                </g>
                {/* Decorative circuit frame around central diamond */}
                <path
                  d="M230 132 L292 200 L230 268 L168 200 Z"
                  fill="rgba(16, 12, 22, 0.9)"
                  stroke="rgba(75, 231, 255, 0.5)"
                  strokeWidth="1.5"
                />
              </svg>

              {/* Central Level Diamond Core */}
              <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
                <div className="phantom-diamond-core flex size-[116px] flex-col items-center justify-center border border-[#4be7ff]/60 bg-gradient-to-b from-[#131928] to-[#0a0d16] text-center shadow-[0_0_24px_rgba(75,231,255,0.2)]">
                  <span className="phantom-mono text-2xl font-bold text-[#eaf0f6]">{level}</span>
                  <span className="phantom-font-display text-[10px] font-bold uppercase tracking-[0.22em] text-[#4be7ff]">
                    Nível
                  </span>
                </div>
              </div>

              {/* 6 Hexagonal Nodes */}
              {renderAttributeHexNode('destreza', 'absolute left-1/2 top-0 -translate-x-1/2')}
              {renderAttributeHexNode('forca', 'absolute left-0 top-[72px]')}
              {renderAttributeHexNode('tecnica', 'absolute right-0 top-[72px]')}
              {renderAttributeHexNode('intelecto', 'absolute left-0 bottom-[72px]')}
              {renderAttributeHexNode('moral', 'absolute right-0 bottom-[72px]')}
              {renderAttributeHexNode('vigor', 'absolute bottom-0 left-1/2 -translate-x-1/2')}
            </div>

            {/* Mobile Responsive Hex Grid */}
            <div className="flex w-full flex-col items-center gap-3 md:hidden">
              <div className="phantom-diamond-core flex size-24 flex-col items-center justify-center bg-gradient-to-b from-[#131928] to-[#0a0d16] text-center ring-1 ring-[#4be7ff]/50">
                <span className="phantom-mono text-xl font-bold text-[#eaf0f6]">{level}</span>
                <span className="phantom-font-display text-[9px] font-bold uppercase tracking-[0.2em] text-[#4be7ff]">
                  Nível
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {PHANTOM_ATTRIBUTE_FIELDS.map(field => renderAttributeHexNode(field.key))}
              </div>
            </div>
          </div>

          {/* Painel Inspetor à direita (estilo BODY LVL 5 / 20 da Imagem 1) */}
          <aside className="phantom-inspector flex flex-col justify-between p-4">
            <div>
              <div className="flex items-start justify-between gap-2 border-b border-[#ff5b52]/30 pb-2.5">
                <div>
                  <h3 className="phantom-font-display text-lg font-bold uppercase tracking-wider text-[#ff6d63]">
                    {selectedField.label}
                  </h3>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#4be7ff]">
                    Valor {selectedVal} / 25
                  </p>
                </div>
                <LimitHint text="Ref: máx. 25" active={selectedVal > 25} />
              </div>

              <p className="mt-3 text-xs font-semibold text-[#f6b82d]">{info.subtitle}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#d7e0eb]">{info.description}</p>

              <ul className="mt-3 space-y-1 border-t border-white/10 pt-2.5 text-[11px] text-[#b4c2d1]">
                {info.affects.map(item => (
                  <li key={item} className="flex items-center gap-1.5">
                    <span className="size-1 rounded-full bg-[#4be7ff]" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 border-t border-[#ff5b52]/25 pt-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleAttrChange(selectedAttr, String(selectedVal - 1))}
                  className="rounded-sm border border-[#e03c3c]/50 bg-black/40 px-3 py-1.5 text-sm font-bold text-[#ff8b83] hover:border-[#4be7ff] hover:text-[#4be7ff]"
                >
                  −
                </button>
                <input
                  type="number"
                  aria-label={`Valor selecionado de ${selectedField.label}`}
                  value={selectedVal}
                  onChange={event => handleAttrChange(selectedAttr, event.target.value)}
                  className="phantom-field phantom-mono min-w-0 flex-1 rounded-sm border px-2 py-1.5 text-center text-base font-bold text-[#4be7ff]"
                />
                <button
                  type="button"
                  onClick={() => handleAttrChange(selectedAttr, String(selectedVal + 1))}
                  className="rounded-sm border border-[#e03c3c]/50 bg-black/40 px-3 py-1.5 text-sm font-bold text-[#ff8b83] hover:border-[#4be7ff] hover:text-[#4be7ff]"
                >
                  +
                </button>
              </div>
            </div>
          </aside>
        </div>
      </section>
    );
  };

  const renderPersonagemTab = () => (
    <div className="grid gap-5">
      <section className={PANEL_CLASS}>
        <SectionHeading
          action={
            <div className="flex flex-wrap items-center gap-2">
              {data.origin ? (
                <button
                  type="button"
                  onClick={() => setActiveTab('Origem')}
                  className="rounded-sm border border-[#4be7ff]/45 bg-[#4be7ff]/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-[#7bf0ff] hover:bg-[#4be7ff]/20"
                >
                  Origem: {data.origin}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveTab('Origem')}
                  className="rounded-sm border border-[#f6b82d]/50 bg-[#f6b82d]/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-[#fbd370] hover:bg-[#f6b82d]/20"
                >
                  Escolher Origem
                </button>
              )}
              <span className="phantom-mono rounded-sm border border-[#f6b82d]/40 bg-[#1a1208] px-2.5 py-1 text-xs font-bold text-[#f6b82d]">
                €$ {data.eddies ?? 0}
              </span>
            </div>
          }
        >
          Identificação
        </SectionHeading>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className={`${LABEL_CLASS} sm:col-span-2`}>
            Nome do Corredor
            <input
              type="text"
              value={character.name}
              onChange={event => onChange({ name: event.target.value })}
              className={FIELD_CLASS}
            />
          </label>
          <label className={LABEL_CLASS}>
            Codinome / Papel
            <input
              type="text"
              value={character.title}
              onChange={event => onChange({ title: event.target.value })}
              className={FIELD_CLASS}
            />
          </label>
          <label className={LABEL_CLASS}>
            <span className="flex items-center justify-between gap-2">
              <span>Nível (1–60)</span>
              <LimitHint text="Referência: nível 1 a 60" active={level < 1 || level > 60} />
            </span>
            <input
              type="number"
              value={level}
              onChange={event => onChange({ level: Number(event.target.value) })}
              className={`${FIELD_CLASS} phantom-mono ${level < 1 || level > 60 ? 'border-[#ff2e93]' : ''}`}
            />
          </label>
        </div>
      </section>

      {/* Barras: PV (Magenta Neon) & RAM (Seccionada em chips) */}
      <section className="grid gap-5 lg:grid-cols-2">
        <article className={PANEL_CLASS}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="phantom-font-display text-lg font-semibold uppercase tracking-wider text-[#ff73b9]">
              Pontos de Vida (PV)
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateData({ pvCurrent: pvCurrent - 1 })}
                className="rounded-sm border border-[#ff2e93]/45 bg-[#ff2e93]/10 px-2.5 py-1 text-xs font-bold text-[#ff87c3] hover:bg-[#ff2e93]/20"
              >
                −1
              </button>
              <input
                type="number"
                aria-label="PV atual"
                value={pvCurrent}
                onChange={event => updateData({ pvCurrent: Number(event.target.value) })}
                className="phantom-field phantom-mono w-20 rounded-sm border px-2 py-1 text-center text-sm font-bold text-[#ff87c3]"
              />
              <span className="phantom-mono text-sm text-[#bcc7d4]">/ {pvMax}</span>
              <button
                type="button"
                onClick={() => updateData({ pvCurrent: pvCurrent + 1 })}
                className="rounded-sm border border-[#ff2e93]/45 bg-[#ff2e93]/10 px-2.5 py-1 text-xs font-bold text-[#ff87c3] hover:bg-[#ff2e93]/20"
              >
                +1
              </button>
              <button
                type="button"
                onClick={() => updateData({ pvCurrent: pvMax })}
                className="rounded-sm border border-white/20 px-2 py-1 text-[11px] font-semibold text-[#bcc7d4] hover:border-[#ff2e93]/50 hover:text-[#ff87c3]"
              >
                Máx
              </button>
            </div>
          </div>
          <div className="h-3.5 w-full overflow-hidden rounded-sm border border-[#ff2e93]/40 bg-[#080408]">
            <div
              className="phantom-pv-bar h-full transition-all duration-300"
              style={{
                width: `${pvMax > 0 ? Math.max(0, Math.min(100, (pvCurrent / pvMax) * 100)) : 0}%`,
              }}
            />
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className={LABEL_CLASS}>
              PV de Treinar Vitalidade
              <input
                type="number"
                value={data.pvTrainVitality ?? 0}
                onChange={event => updateData({ pvTrainVitality: Number(event.target.value) })}
                className={`${FIELD_CLASS} phantom-mono`}
              />
            </label>
            <label className={LABEL_CLASS}>
              Bônus manual (PV máx.)
              <input
                type="number"
                value={data.pvBonus ?? 0}
                onChange={event => updateData({ pvBonus: Number(event.target.value) })}
                className={`${FIELD_CLASS} phantom-mono`}
              />
            </label>
          </div>
        </article>

        <article className={PANEL_CLASS}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="phantom-font-display flex items-center gap-2 text-lg font-semibold uppercase tracking-wider text-[#3FA9FF]">
              <Cpu size={18} /> RAM
            </h2>
            <span className="phantom-mono text-sm font-bold text-[#eaf0f6]">
              <span className="text-[#3FA9FF]">{ramCurrent}</span> / {ramMax}
              <span className="ml-2 text-xs font-normal text-[#909eab]">
                (Recarga: +{ramRecharge})
              </span>
            </span>
          </div>

          <div
            aria-label="Barra seccionada de RAM"
            className="flex flex-wrap gap-1.5 rounded-sm border border-[#e03c3c]/25 bg-[#090508] p-2.5"
          >
            {ramChips.length === 0 ? (
              <span className="text-xs text-[#8a7f8a]">0 de RAM máxima.</span>
            ) : (
              ramChips.map((available, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleRamChip(idx)}
                  aria-label={`Chip de RAM ${idx + 1}: ${available ? 'disponível' : 'gasto'}`}
                  title={available ? 'Disponível (clique para gastar)' : 'Gasto (clique para restaurar)'}
                  className="rounded-sm p-0.5 transition hover:scale-110 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#3FA9FF]"
                >
                  <RamChipIcon available={available} />
                </button>
              ))
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="flex items-center overflow-hidden rounded-sm border border-[#e03c3c]/40 bg-[#090508]">
              <input
                type="number"
                aria-label="Quantidade de RAM para gastar"
                min={0}
                value={ramSpendInput}
                onChange={event => setRamSpendInput(event.target.value)}
                className="phantom-mono w-14 bg-transparent px-2 py-1.5 text-center text-xs text-[#eaf0f6] outline-none"
              />
              <button
                type="button"
                onClick={spendRam}
                className="bg-[#FF4D4D]/25 px-3 py-1.5 text-xs font-semibold uppercase text-[#ff8585] transition hover:bg-[#FF4D4D]/40"
              >
                Gastar
              </button>
            </div>
            <button
              type="button"
              onClick={rechargeRam}
              className="rounded-sm border border-[#3FA9FF]/50 bg-[#3FA9FF]/15 px-3 py-1.5 text-xs font-semibold uppercase text-[#7ec7ff] transition hover:bg-[#3FA9FF]/30"
            >
              Recarregar (+{ramRecharge})
            </button>
            <button
              type="button"
              onClick={endSceneRam}
              className="rounded-sm border border-[#4be7ff]/45 bg-[#4be7ff]/10 px-3 py-1.5 text-xs font-semibold uppercase text-[#7bf0ff] transition hover:bg-[#4be7ff]/20"
            >
              Fim da cena
            </button>
          </div>
        </article>
      </section>

      {/* Atributos Hexagonal Hub */}
      {renderAttributesHub()}

      {/* Status */}
      <section className={PANEL_CLASS}>
        <SectionHeading
          action={
            <div className="flex flex-wrap gap-4 text-xs">
              <label className="flex cursor-pointer items-center gap-2 text-[#eaf0f6]">
                <input
                  type="checkbox"
                  checked={Boolean(data.fragileBody)}
                  onChange={event => updateData({ fragileBody: event.target.checked })}
                  className="size-4 accent-[#ff5b52]"
                />
                Corpo Frágil (−4 PV)
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-[#eaf0f6]">
                <input
                  type="checkbox"
                  checked={Boolean(data.unstableMind)}
                  onChange={event => updateData({ unstableMind: event.target.checked })}
                  className="size-4 accent-[#ff5b52]"
                />
                Mente Instável (−3 Capacidade de cromo)
              </label>
            </div>
          }
        >
          Status
        </SectionHeading>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <div className={SUBPANEL_CLASS}>
            <div className="flex items-baseline justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#ff7c73]">
                <Shield size={13} className="text-[#4be7ff]" /> Defesa
              </span>
              <strong className="phantom-mono text-2xl font-bold text-[#4be7ff]">{defense}</strong>
            </div>
            <label className={`${LABEL_CLASS} mt-2.5`}>
              Bônus manual
              <input
                type="number"
                value={data.defenseBonus ?? 0}
                onChange={event => updateData({ defenseBonus: Number(event.target.value) })}
                className={`${FIELD_CLASS} phantom-mono`}
              />
            </label>
          </div>

          <div className={SUBPANEL_CLASS}>
            <div className="flex items-baseline justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#ff7c73]">
                <Wifi size={13} className="text-[#3FA9FF]" /> Defesa de Rede
              </span>
              <strong className="phantom-mono text-2xl font-bold text-[#3FA9FF]">{netDefense}</strong>
            </div>
            <label className={`${LABEL_CLASS} mt-2.5`}>
              Bônus manual
              <input
                type="number"
                value={data.netDefenseBonus ?? 0}
                onChange={event => updateData({ netDefenseBonus: Number(event.target.value) })}
                className={`${FIELD_CLASS} phantom-mono`}
              />
            </label>
          </div>

          <div className={SUBPANEL_CLASS}>
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-bold uppercase text-[#ff7c73]">Movimentação</span>
              <strong className="phantom-mono text-2xl font-bold text-[#eaf0f6]">{movement} m</strong>
            </div>
            <label className={`${LABEL_CLASS} mt-2.5`}>
              Bônus manual
              <input
                type="number"
                value={data.movementBonus ?? 0}
                onChange={event => updateData({ movementBonus: Number(event.target.value) })}
                className={`${FIELD_CLASS} phantom-mono`}
              />
            </label>
          </div>

          <div className={SUBPANEL_CLASS}>
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-bold uppercase text-[#ff7c73]">Capacidade de cromo</span>
              <strong className="phantom-mono text-2xl font-bold text-[#f6b82d]">
                {chromeCapacity}
              </strong>
            </div>
            <label className={`${LABEL_CLASS} mt-2.5`}>
              Bônus manual
              <input
                type="number"
                value={data.chromeCapacityBonus ?? 0}
                onChange={event => updateData({ chromeCapacityBonus: Number(event.target.value) })}
                className={`${FIELD_CLASS} phantom-mono`}
              />
            </label>
          </div>

          <div className={SUBPANEL_CLASS}>
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-bold uppercase text-[#ff7c73]">RAM máxima</span>
              <strong className="phantom-mono text-2xl font-bold text-[#3FA9FF]">{ramMax}</strong>
            </div>
            <label className={`${LABEL_CLASS} mt-2.5`}>
              Bônus manual
              <input
                type="number"
                value={data.ramBonus ?? 0}
                onChange={event => updateData({ ramBonus: Number(event.target.value) })}
                className={`${FIELD_CLASS} phantom-mono`}
              />
            </label>
          </div>

          <div className={SUBPANEL_CLASS}>
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-bold uppercase text-[#ff7c73]">Recarga de RAM</span>
              <strong className="phantom-mono text-2xl font-bold text-[#7ec7ff]">{ramRecharge}</strong>
            </div>
            <label className={`${LABEL_CLASS} mt-2.5`}>
              Bônus manual
              <input
                type="number"
                value={data.ramRechargeBonus ?? 0}
                onChange={event => updateData({ ramRechargeBonus: Number(event.target.value) })}
                className={`${FIELD_CLASS} phantom-mono`}
              />
            </label>
          </div>
        </div>
      </section>

      {/* Perícias */}
      <section className={PANEL_CLASS}>
        <SectionHeading
          action={
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#f6b82d]">
                PT extras
                <input
                  type="number"
                  aria-label="PT extras (para Treinar Perícia)"
                  value={data.extraPT ?? 0}
                  onChange={event => updateData({ extraPT: Number(event.target.value) })}
                  className="phantom-field phantom-mono w-20 rounded-sm border px-2 py-1 text-center text-xs text-[#f6b82d]"
                />
              </label>
              <span
                className={`phantom-mono rounded-sm border px-3 py-1 text-xs font-semibold ${
                  ptDistributed > ptAvailable
                    ? 'border-[#ff2e93]/55 bg-[#ff2e93]/15 text-[#ff93c7]'
                    : 'border-[#f6b82d]/45 bg-[#f6b82d]/10 text-[#f8d070]'
                }`}
              >
                PT: {ptDistributed} / {ptAvailable}
              </span>
              <LimitHint text="PT distribuídos acima do disponível" active={ptDistributed > ptAvailable} />
            </div>
          }
        >
          Perícias
        </SectionHeading>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#e03c3c]/30 text-[10px] font-bold uppercase tracking-wider text-[#ff7c73]">
                <th className="py-2 pr-3">Perícia</th>
                <th className="w-16 px-2 py-2 text-center">Base</th>
                <th className="w-24 px-2 py-2 text-center">PT</th>
                <th className="w-20 px-2 py-2 text-center">Treino</th>
                <th className="w-24 px-2 py-2 text-center">Bônus manual</th>
                <th className="w-20 pl-2 py-2 text-center">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e03c3c]/15">
              {computedSkills.map(skill => (
                <tr key={skill.name} className="hover:bg-[#e03c3c]/[0.06]">
                  <td className="py-2 pr-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-[#eaf0f6]">
                        {skill.name}
                        {skill.requiresTraining ? ' ★' : ''}
                      </span>
                      {skill.requiresTraining && skill.pt <= 0 && (
                        <span className="rounded-sm border border-[#e03c3c]/45 bg-[#e03c3c]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#ff9b95]">
                          exige treinamento
                        </span>
                      )}
                      {skill.totalOffset < 0 && (
                        <span
                          title="Esta perícia aplica −1 no total (mínimo 0)"
                          className="phantom-mono text-[10px] text-[#9b8f99]"
                        >
                          (−1 total)
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="phantom-mono px-2 py-2 text-center text-[#bcc7d4]">{skill.base}</td>
                  <td className="px-2 py-1.5 text-center">
                    <input
                      type="number"
                      aria-label={`PT de ${skill.name}`}
                      value={skill.pt}
                      onChange={event => handleSkillChange(skill.name, 'pt', Number(event.target.value))}
                      className="phantom-field phantom-mono w-20 rounded-sm border px-2 py-1 text-center text-xs"
                    />
                  </td>
                  <td className="phantom-mono px-2 py-2 text-center text-[#f6b82d]">
                    +{skill.training}
                  </td>
                  <td className="px-2 py-1.5 text-center">
                    <input
                      type="number"
                      aria-label={`Bônus manual de ${skill.name}`}
                      value={skill.manualBonus}
                      onChange={event =>
                        handleSkillChange(skill.name, 'manualBonus', Number(event.target.value))
                      }
                      className="phantom-field phantom-mono w-20 rounded-sm border px-2 py-1 text-center text-xs"
                    />
                  </td>
                  <td className="phantom-mono pl-2 py-2 text-center text-base font-bold text-[#4be7ff]">
                    {skill.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Anotações */}
      <section className={PANEL_CLASS}>
        <SectionHeading>Diário & Anotações</SectionHeading>
        <textarea
          rows={5}
          aria-label="Anotações gerais"
          placeholder="Contatos, dívidas, pistas, contratos e anotações de campanha..."
          value={character.notes || ''}
          onChange={event => onChange({ notes: event.target.value })}
          className={`${FIELD_CLASS} resize-y leading-relaxed`}
        />
      </section>
    </div>
  );

  const renderOrigemTab = () => {
    const originAttrBought = Number(data.originAttrBought) || 0;
    const originRamBought = Number(data.originRamBought) || 0;
    const originPvPurchases = Number(data.originPvPurchases) || 0;
    const originPtBought = Number(data.originPtBought) || 0;
    const originEddiesPurchases = Number(data.originEddiesPurchases) || 0;
    const originAbilities = data.originAbilities || [];
    const complications = data.complications || [];
    const isBudgetManual =
      (data.originBudgetSpentManual !== null && data.originBudgetSpentManual !== undefined) ||
      (data.originBudgetTotalManual !== null && data.originBudgetTotalManual !== undefined);

    return (
      <div className="grid gap-5">
        <section className={PANEL_CLASS}>
          <SectionHeading>Origem do Personagem</SectionHeading>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className={LABEL_CLASS}>
              Origem
              <select
                value={data.origin || ''}
                onChange={event => handleSelectOrigin(event.target.value as PhantomOriginName)}
                className={FIELD_CLASS}
              >
                <option value="">Escolher origem...</option>
                {PHANTOM_ORIGINS.map(origin => (
                  <option key={origin.name} value={origin.name}>
                    {origin.name}
                  </option>
                ))}
              </select>
            </label>
            <label className={LABEL_CLASS}>
              PV base da Origem
              <input
                type="number"
                value={originBasePV}
                onChange={event => updateData({ originBasePV: Number(event.target.value) })}
                className={`${FIELD_CLASS} phantom-mono`}
              />
            </label>
            <label className={LABEL_CLASS}>
              RAM base da Origem
              <input
                type="number"
                value={originBaseRAM}
                onChange={event => updateData({ originBaseRAM: Number(event.target.value) })}
                className={`${FIELD_CLASS} phantom-mono`}
              />
            </label>
            <label className={LABEL_CLASS}>
              Habilidade de Origem gratuita
              <input
                type="text"
                value={data.freeOriginAbilityName || ''}
                onChange={event => updateData({ freeOriginAbilityName: event.target.value })}
                placeholder="Nome da habilidade gratuita"
                className={FIELD_CLASS}
              />
            </label>
          </div>
          <label className={`${LABEL_CLASS} mt-4`}>
            Descrição da Habilidade de Origem gratuita
            <textarea
              rows={2}
              value={data.freeOriginAbilityDescription || ''}
              onChange={event => updateData({ freeOriginAbilityDescription: event.target.value })}
              placeholder="Efeito e detalhes da habilidade gratuita da Origem..."
              className={`${FIELD_CLASS} resize-y`}
            />
          </label>
        </section>

        {/* Orçamento da Origem */}
        <section className={PANEL_CLASS}>
          <SectionHeading
            action={
              <div className="flex flex-wrap items-center gap-2">
                <div
                  className={`flex items-center gap-1.5 rounded-sm border px-2.5 py-1 ${
                    originBudgetSpent > originBudgetTotal
                      ? 'border-[#ff2e93]/55 bg-[#ff2e93]/15'
                      : 'border-[#4be7ff]/45 bg-[#0e1b24]'
                  }`}
                >
                  <input
                    type="number"
                    aria-label="Pontos gastos na Origem"
                    value={originBudgetSpent}
                    onChange={event =>
                      updateData({
                        originBudgetSpentManual:
                          event.target.value === '' ? null : Number(event.target.value),
                      })
                    }
                    className="phantom-mono w-14 rounded-sm bg-black/50 px-1.5 py-0.5 text-center text-sm font-bold text-[#eaf0f6] outline-none"
                  />
                  <span className="phantom-mono text-sm text-[#8a7f8a]">/</span>
                  <input
                    type="number"
                    aria-label="Orçamento total da Origem"
                    value={originBudgetTotal}
                    onChange={event =>
                      updateData({
                        originBudgetTotalManual:
                          event.target.value === '' ? null : Number(event.target.value),
                      })
                    }
                    className="phantom-mono w-14 rounded-sm bg-black/50 px-1.5 py-0.5 text-center text-sm font-bold text-[#4be7ff] outline-none"
                  />
                </div>
                {isBudgetManual && (
                  <button
                    type="button"
                    title="Voltar ao cálculo automático"
                    onClick={() =>
                      updateData({ originBudgetSpentManual: null, originBudgetTotalManual: null })
                    }
                    className="inline-flex items-center gap-1 rounded-sm border border-white/15 px-2 py-1 text-[10px] font-semibold text-[#bcc7d4] hover:border-[#4be7ff]"
                  >
                    <RotateCcw size={11} /> Auto
                  </button>
                )}

                <div
                  className="relative"
                  onMouseEnter={() => setOriginHelpOpen(true)}
                  onMouseLeave={() => setOriginHelpOpen(false)}
                >
                  <button
                    type="button"
                    aria-label="Informações do Orçamento da Origem"
                    aria-expanded={originHelpOpen}
                    onClick={() => setOriginHelpOpen(open => !open)}
                    className="grid size-7 place-items-center rounded-full border border-[#4be7ff]/60 bg-[#4be7ff]/15 text-[#7bf0ff] transition hover:bg-[#4be7ff]/30"
                  >
                    <HelpCircle size={15} />
                  </button>
                  {originHelpOpen && (
                    <div
                      role="tooltip"
                      className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[85vw] rounded-sm border border-[#4be7ff]/60 bg-[#12070c] p-3.5 text-xs leading-relaxed text-[#e6edf5] shadow-[0_18px_42px_rgba(0,0,0,0.92)]"
                    >
                      <p className="mb-1.5 font-bold uppercase tracking-wider text-[#4be7ff]">
                        Tabela de compras da Origem
                      </p>
                      <ul className="space-y-1">
                        <li>+1 ponto de atributo: 4 pontos cada (referência: máx. 3 compras, 2 no mesmo atributo)</li>
                        <li>+1 RAM máxima: 3 pontos cada (referência: máx. 2)</li>
                        <li>+2 PV máximos: 1 ponto cada (referência: máx. 10)</li>
                        <li>+1 ponto de treinamento: 1 ponto cada (referência: máx. 8)</li>
                        <li>+100 eddies: 1 ponto cada (referência: máx. 10)</li>
                      </ul>
                    </div>
                  )}
                </div>
                <LimitHint
                  text="Gasto acima do orçamento"
                  active={originBudgetSpent > originBudgetTotal}
                />
              </div>
            }
          >
            Orçamento da Origem
          </SectionHeading>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className={SUBPANEL_CLASS}>
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-[#eaf0f6]">+1 ponto de atributo</span>
                <LimitHint text="Ref: máx. 3" active={originAttrBought > 3} />
              </div>
              <p className="mt-0.5 text-[11px] text-[#9b8f99]">4 pts cada</p>
              <input
                type="number"
                aria-label="Compras de +1 ponto de atributo"
                value={originAttrBought}
                onChange={event => updateData({ originAttrBought: Number(event.target.value) })}
                className={`${FIELD_CLASS} phantom-mono mt-2 text-center`}
              />
            </div>

            <div className={SUBPANEL_CLASS}>
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-[#eaf0f6]">+1 RAM máxima</span>
                <LimitHint text="Ref: máx. 2" active={originRamBought > 2} />
              </div>
              <p className="mt-0.5 text-[11px] text-[#9b8f99]">3 pts cada</p>
              <input
                type="number"
                aria-label="Compras de +1 RAM máxima"
                value={originRamBought}
                onChange={event => updateData({ originRamBought: Number(event.target.value) })}
                className={`${FIELD_CLASS} phantom-mono mt-2 text-center`}
              />
            </div>

            <div className={SUBPANEL_CLASS}>
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-[#eaf0f6]">+2 PV máximos</span>
                <LimitHint text="Ref: máx. 10" active={originPvPurchases > 10} />
              </div>
              <p className="mt-0.5 text-[11px] text-[#9b8f99]">
                1 pt cada (+{originPvPurchases * 2} PV)
              </p>
              <input
                type="number"
                aria-label="Compras de +2 PV máximos"
                value={originPvPurchases}
                onChange={event => updateData({ originPvPurchases: Number(event.target.value) })}
                className={`${FIELD_CLASS} phantom-mono mt-2 text-center`}
              />
            </div>

            <div className={SUBPANEL_CLASS}>
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-[#eaf0f6]">+1 ponto de treinamento</span>
                <LimitHint text="Ref: máx. 8" active={originPtBought > 8} />
              </div>
              <p className="mt-0.5 text-[11px] text-[#9b8f99]">1 pt cada</p>
              <input
                type="number"
                aria-label="Compras de +1 ponto de treinamento"
                value={originPtBought}
                onChange={event => updateData({ originPtBought: Number(event.target.value) })}
                className={`${FIELD_CLASS} phantom-mono mt-2 text-center`}
              />
            </div>

            <div className={SUBPANEL_CLASS}>
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-[#eaf0f6]">+100 eddies</span>
                <LimitHint text="Ref: máx. 10" active={originEddiesPurchases > 10} />
              </div>
              <p className="mt-0.5 text-[11px] text-[#9b8f99]">
                1 pt cada (+{originEddiesPurchases * 100} €$)
              </p>
              <input
                type="number"
                aria-label="Compras de +100 eddies"
                value={originEddiesPurchases}
                onChange={event => updateOriginEddiesPurchases(Number(event.target.value))}
                className={`${FIELD_CLASS} phantom-mono mt-2 text-center`}
              />
            </div>
          </div>
        </section>

        {/* Habilidades de Origem compradas */}
        <section className={PANEL_CLASS}>
          <SectionHeading
            action={
              <AddBtn
                onClick={() => {
                  const entry: PhantomOriginAbility = {
                    id: crypto.randomUUID(),
                    name: '',
                    cost: 3,
                    actionType: 'Passiva',
                    ram: '0',
                    description: '',
                  };
                  updateData({ originAbilities: [...originAbilities, entry] });
                }}
              >
                Adicionar habilidade de Origem
              </AddBtn>
            }
          >
            Habilidades de Origem compradas
          </SectionHeading>
          {originAbilities.length === 0 ? (
            <p className="rounded-sm border border-dashed border-[#e03c3c]/30 p-4 text-sm text-[#9b8f99]">
              Nenhuma habilidade de Origem comprada ainda.
            </p>
          ) : (
            <div className="grid gap-3">
              {originAbilities.map(entry => (
                <article key={entry.id} className={SUBPANEL_CLASS}>
                  <div className="grid gap-3 sm:grid-cols-[1.5fr_110px_1fr_100px_auto] sm:items-end">
                    <label className={LABEL_CLASS}>
                      Nome
                      <input
                        type="text"
                        value={entry.name}
                        onChange={event =>
                          updateData({
                            originAbilities: patchById(originAbilities, entry.id, {
                              name: event.target.value,
                            }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                    <label className={LABEL_CLASS}>
                      Custo
                      <select
                        value={entry.cost}
                        onChange={event =>
                          updateData({
                            originAbilities: patchById(originAbilities, entry.id, {
                              cost: Number(event.target.value) as 3 | 4 | 5,
                            }),
                          })
                        }
                        className={FIELD_CLASS}
                      >
                        <option value={3}>3 pts</option>
                        <option value={4}>4 pts</option>
                        <option value={5}>5 pts</option>
                      </select>
                    </label>
                    <label className={LABEL_CLASS}>
                      Tipo de ação
                      <input
                        type="text"
                        value={entry.actionType}
                        onChange={event =>
                          updateData({
                            originAbilities: patchById(originAbilities, entry.id, {
                              actionType: event.target.value,
                            }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                    <label className={LABEL_CLASS}>
                      RAM
                      <input
                        type="text"
                        value={entry.ram}
                        onChange={event =>
                          updateData({
                            originAbilities: patchById(originAbilities, entry.id, {
                              ram: event.target.value,
                            }),
                          })
                        }
                        className={`${FIELD_CLASS} phantom-mono`}
                      />
                    </label>
                    <RemoveBtn
                      label="Remover habilidade de Origem"
                      onClick={() =>
                        updateData({
                          originAbilities: originAbilities.filter(item => item.id !== entry.id),
                        })
                      }
                    />
                  </div>
                  <label className={`${LABEL_CLASS} mt-3`}>
                    Descrição
                    <textarea
                      rows={2}
                      value={entry.description}
                      onChange={event =>
                        updateData({
                          originAbilities: patchById(originAbilities, entry.id, {
                            description: event.target.value,
                          }),
                        })
                      }
                      className={`${FIELD_CLASS} resize-y`}
                    />
                  </label>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Complicações */}
        <section className={PANEL_CLASS}>
          <SectionHeading
            action={
              <AddBtn
                onClick={() => {
                  const comp: PhantomComplication = {
                    id: crypto.randomUUID(),
                    name: '',
                    value: 3,
                    description: '',
                  };
                  updateData({ complications: [...complications, comp] });
                }}
              >
                Adicionar complicação
              </AddBtn>
            }
          >
            Complicações
          </SectionHeading>

          <div className="mb-4 flex flex-wrap gap-4 rounded-sm border border-[#e03c3c]/30 bg-[#0b0609] p-3 text-xs">
            <label className="flex cursor-pointer items-center gap-2 text-[#eaf0f6]">
              <input
                type="checkbox"
                checked={Boolean(data.fragileBody)}
                onChange={event => updateData({ fragileBody: event.target.checked })}
                className="size-4 accent-[#ff5b52]"
              />
              Corpo Frágil (−4 PV máximos)
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-[#eaf0f6]">
              <input
                type="checkbox"
                checked={Boolean(data.unstableMind)}
                onChange={event => updateData({ unstableMind: event.target.checked })}
                className="size-4 accent-[#ff5b52]"
              />
              Mente Instável (−3 Capacidade de cromo)
            </label>
          </div>

          {complications.length === 0 ? (
            <p className="rounded-sm border border-dashed border-[#e03c3c]/30 p-4 text-sm text-[#9b8f99]">
              Nenhuma complicação adicionada.
            </p>
          ) : (
            <div className="grid gap-3">
              {complications.map(comp => (
                <article key={comp.id} className={SUBPANEL_CLASS}>
                  <div className="grid gap-3 sm:grid-cols-[1fr_130px_auto] sm:items-end">
                    <label className={LABEL_CLASS}>
                      Nome
                      <input
                        type="text"
                        value={comp.name}
                        onChange={event =>
                          updateData({
                            complications: patchById(complications, comp.id, {
                              name: event.target.value,
                            }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                    <label className={LABEL_CLASS}>
                      Valor
                      <select
                        value={comp.value}
                        onChange={event =>
                          updateData({
                            complications: patchById(complications, comp.id, {
                              value: Number(event.target.value) as 3 | 4 | 5,
                            }),
                          })
                        }
                        className={FIELD_CLASS}
                      >
                        <option value={3}>3 pts</option>
                        <option value={4}>4 pts</option>
                        <option value={5}>5 pts</option>
                      </select>
                    </label>
                    <RemoveBtn
                      label="Remover complicação"
                      onClick={() =>
                        updateData({
                          complications: complications.filter(item => item.id !== comp.id),
                        })
                      }
                    />
                  </div>
                  <label className={`${LABEL_CLASS} mt-3`}>
                    Descrição
                    <textarea
                      rows={2}
                      value={comp.description}
                      onChange={event =>
                        updateData({
                          complications: patchById(complications, comp.id, {
                            description: event.target.value,
                          }),
                        })
                      }
                      className={`${FIELD_CLASS} resize-y`}
                    />
                  </label>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  };

  const renderHabilidadesTab = () => {
    const abilities = data.abilities || [];
    const advantages = data.advantages || [];
    const talents = data.talents || [];
    const talentLimit = level >= 60 ? 3 : 2;
    const isAbilitiesManual =
      (data.abilitiesChosenManual !== null && data.abilitiesChosenManual !== undefined) ||
      (data.abilitiesAvailableManual !== null && data.abilitiesAvailableManual !== undefined);

    return (
      <div className="grid gap-5">
        {/* Habilidades */}
        <section className={PANEL_CLASS}>
          <SectionHeading
            action={
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#f6b82d]">
                  Habilidades:
                </span>
                <div
                  className={`flex items-center gap-1 rounded-sm border px-2 py-1 ${
                    abilitiesChosen > abilitiesAvailable
                      ? 'border-[#ff2e93]/55 bg-[#ff2e93]/15'
                      : 'border-[#f6b82d]/45 bg-[#1e1508]'
                  }`}
                >
                  <input
                    type="number"
                    aria-label="Habilidades escolhidas"
                    value={abilitiesChosen}
                    onChange={event =>
                      updateData({
                        abilitiesChosenManual:
                          event.target.value === '' ? null : Number(event.target.value),
                      })
                    }
                    className="phantom-mono w-12 rounded-sm bg-black/50 px-1 py-0.5 text-center text-xs font-bold text-[#eaf0f6] outline-none"
                  />
                  <span className="phantom-mono text-xs text-[#8a7f8a]">/</span>
                  <input
                    type="number"
                    aria-label="Habilidades disponíveis"
                    value={abilitiesAvailable}
                    onChange={event =>
                      updateData({
                        abilitiesAvailableManual:
                          event.target.value === '' ? null : Number(event.target.value),
                      })
                    }
                    className="phantom-mono w-12 rounded-sm bg-black/50 px-1 py-0.5 text-center text-xs font-bold text-[#f6b82d] outline-none"
                  />
                </div>
                {isAbilitiesManual && (
                  <button
                    type="button"
                    title="Voltar ao cálculo automático"
                    onClick={() =>
                      updateData({ abilitiesChosenManual: null, abilitiesAvailableManual: null })
                    }
                    className="inline-flex items-center gap-1 rounded-sm border border-white/15 px-2 py-1 text-[10px] font-semibold text-[#bcc7d4]"
                  >
                    <RotateCcw size={11} /> Auto
                  </button>
                )}
                <LimitHint
                  text="Acima das disponíveis"
                  active={abilitiesChosen > abilitiesAvailable}
                />
                <AddBtn
                  onClick={() => {
                    const entry: PhantomAbility = {
                      id: crypto.randomUUID(),
                      name: '',
                      tree: 'Força',
                      customTree: '',
                      requirement: '',
                      actionType: 'Ação primária',
                      ramCost: '0',
                      description: '',
                    };
                    updateData({ abilities: [...abilities, entry] });
                  }}
                >
                  Adicionar habilidade
                </AddBtn>
              </div>
            }
          >
            Habilidades
          </SectionHeading>
          <p className="mb-3 text-xs text-[#9b8f99]">
            Habilidades de Origem não entram nessa contagem.
          </p>
          {abilities.length === 0 ? (
            <p className="rounded-sm border border-dashed border-[#e03c3c]/30 p-4 text-sm text-[#9b8f99]">
              Nenhuma habilidade adicionada.
            </p>
          ) : (
            <div className="grid gap-3">
              {abilities.map(ability => (
                <article key={ability.id} className={SUBPANEL_CLASS}>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_90px_auto] lg:items-end">
                    <label className={LABEL_CLASS}>
                      Nome
                      <input
                        type="text"
                        value={ability.name}
                        onChange={event =>
                          updateData({
                            abilities: patchById(abilities, ability.id, { name: event.target.value }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                    <label className={LABEL_CLASS}>
                      Árvore
                      <select
                        value={ability.tree}
                        onChange={event =>
                          updateData({
                            abilities: patchById(abilities, ability.id, {
                              tree: event.target.value as PhantomAbility['tree'],
                            }),
                          })
                        }
                        className={FIELD_CLASS}
                      >
                        <option value="Força">Força</option>
                        <option value="Destreza">Destreza</option>
                        <option value="Vigor">Vigor</option>
                        <option value="Técnica">Técnica</option>
                        <option value="Intelecto">Intelecto</option>
                        <option value="Moral">Moral</option>
                        <option value="Customizado">Customizado</option>
                      </select>
                    </label>
                    <label className={LABEL_CLASS}>
                      Requisito
                      <input
                        type="text"
                        value={ability.requirement}
                        onChange={event =>
                          updateData({
                            abilities: patchById(abilities, ability.id, {
                              requirement: event.target.value,
                            }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                    <label className={LABEL_CLASS}>
                      Tipo de ação
                      <input
                        type="text"
                        value={ability.actionType}
                        onChange={event =>
                          updateData({
                            abilities: patchById(abilities, ability.id, {
                              actionType: event.target.value,
                            }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                    <label className={LABEL_CLASS}>
                      Custo RAM
                      <input
                        type="text"
                        value={ability.ramCost}
                        onChange={event =>
                          updateData({
                            abilities: patchById(abilities, ability.id, {
                              ramCost: event.target.value,
                            }),
                          })
                        }
                        className={`${FIELD_CLASS} phantom-mono`}
                      />
                    </label>
                    <RemoveBtn
                      label="Remover habilidade"
                      onClick={() =>
                        updateData({ abilities: abilities.filter(item => item.id !== ability.id) })
                      }
                    />
                  </div>
                  {ability.tree === 'Customizado' && (
                    <label className={`${LABEL_CLASS} mt-3 sm:max-w-xs`}>
                      Nome da árvore customizada
                      <input
                        type="text"
                        value={ability.customTree || ''}
                        onChange={event =>
                          updateData({
                            abilities: patchById(abilities, ability.id, {
                              customTree: event.target.value,
                            }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                  )}
                  <label className={`${LABEL_CLASS} mt-3`}>
                    Descrição
                    <textarea
                      rows={2}
                      value={ability.description}
                      onChange={event =>
                        updateData({
                          abilities: patchById(abilities, ability.id, {
                            description: event.target.value,
                          }),
                        })
                      }
                      className={`${FIELD_CLASS} resize-y`}
                    />
                  </label>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Vantagens */}
        <section className={PANEL_CLASS}>
          <SectionHeading
            action={
              <AddBtn
                onClick={() => {
                  const adv: PhantomAdvantage = {
                    id: crypto.randomUUID(),
                    name: '',
                    category: 'Matador',
                    customCategory: '',
                    rank: 'I',
                    effect: '',
                  };
                  updateData({ advantages: [...advantages, adv] });
                }}
              >
                Adicionar vantagem
              </AddBtn>
            }
          >
            Vantagens ({advantages.length})
          </SectionHeading>
          {advantages.length === 0 ? (
            <p className="rounded-sm border border-dashed border-[#e03c3c]/30 p-4 text-sm text-[#9b8f99]">
              Nenhuma vantagem adicionada.
            </p>
          ) : (
            <div className="grid gap-3">
              {advantages.map(adv => (
                <article key={adv.id} className={SUBPANEL_CLASS}>
                  <div className="grid gap-3 sm:grid-cols-[1.5fr_1fr_130px_auto] sm:items-end">
                    <label className={LABEL_CLASS}>
                      Nome
                      <input
                        type="text"
                        value={adv.name}
                        onChange={event =>
                          updateData({
                            advantages: patchById(advantages, adv.id, { name: event.target.value }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                    <label className={LABEL_CLASS}>
                      Categoria
                      <select
                        value={adv.category}
                        onChange={event =>
                          updateData({
                            advantages: patchById(advantages, adv.id, {
                              category: event.target.value as PhantomAdvantage['category'],
                            }),
                          })
                        }
                        className={FIELD_CLASS}
                      >
                        <option value="Matador">Matador</option>
                        <option value="Trilha-Rede">Trilha-Rede</option>
                        <option value="Shinobi">Shinobi</option>
                        <option value="Bruto">Bruto</option>
                        <option value="Engenheiro">Engenheiro</option>
                        <option value="Customizado">Customizado</option>
                      </select>
                    </label>
                    <label className={LABEL_CLASS}>
                      Grau
                      <select
                        value={adv.rank}
                        onChange={event =>
                          updateData({
                            advantages: patchById(advantages, adv.id, {
                              rank: event.target.value as PhantomAdvantage['rank'],
                            }),
                          })
                        }
                        className={`${FIELD_CLASS} text-[#f6b82d]`}
                      >
                        <option value="I">I</option>
                        <option value="II">II</option>
                        <option value="III">III</option>
                        <option value="IV">IV</option>
                        <option value="V">V</option>
                        <option value="Suprema">Suprema</option>
                      </select>
                    </label>
                    <RemoveBtn
                      label="Remover vantagem"
                      onClick={() =>
                        updateData({ advantages: advantages.filter(item => item.id !== adv.id) })
                      }
                    />
                  </div>
                  {adv.category === 'Customizado' && (
                    <label className={`${LABEL_CLASS} mt-3 sm:max-w-xs`}>
                      Categoria customizada
                      <input
                        type="text"
                        value={adv.customCategory || ''}
                        onChange={event =>
                          updateData({
                            advantages: patchById(advantages, adv.id, {
                              customCategory: event.target.value,
                            }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                  )}
                  <label className={`${LABEL_CLASS} mt-3`}>
                    Efeito
                    <textarea
                      rows={2}
                      value={adv.effect}
                      onChange={event =>
                        updateData({
                          advantages: patchById(advantages, adv.id, { effect: event.target.value }),
                        })
                      }
                      className={`${FIELD_CLASS} resize-y`}
                    />
                  </label>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Talentos */}
        <section className={PANEL_CLASS}>
          <SectionHeading
            action={
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#f6b82d]">Limite de 2 Talentos (3 no nível 60).</span>
                <LimitHint
                  text={`Acima da referência (${talents.length}/${talentLimit})`}
                  active={talents.length > talentLimit}
                />
                <AddBtn
                  onClick={() => {
                    const talent: PhantomTalent = {
                      id: crypto.randomUUID(),
                      name: '',
                      theme: 'Combate',
                      customTheme: '',
                      description: '',
                    };
                    updateData({ talents: [...talents, talent] });
                  }}
                >
                  Adicionar talento
                </AddBtn>
              </div>
            }
          >
            Talentos ({talents.length})
          </SectionHeading>
          {talents.length === 0 ? (
            <p className="rounded-sm border border-dashed border-[#e03c3c]/30 p-4 text-sm text-[#9b8f99]">
              Nenhum talento adicionado.
            </p>
          ) : (
            <div className="grid gap-3">
              {talents.map(talent => (
                <article key={talent.id} className={SUBPANEL_CLASS}>
                  <div className="grid gap-3 sm:grid-cols-[1.5fr_1fr_auto] sm:items-end">
                    <label className={LABEL_CLASS}>
                      Nome
                      <input
                        type="text"
                        value={talent.name}
                        onChange={event =>
                          updateData({
                            talents: patchById(talents, talent.id, { name: event.target.value }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                    <label className={LABEL_CLASS}>
                      Tema
                      <select
                        value={talent.theme}
                        onChange={event =>
                          updateData({
                            talents: patchById(talents, talent.id, {
                              theme: event.target.value as PhantomTalent['theme'],
                            }),
                          })
                        }
                        className={FIELD_CLASS}
                      >
                        <option value="Combate">Combate</option>
                        <option value="Rua">Rua</option>
                        <option value="Rede">Rede</option>
                        <option value="Social">Social</option>
                        <option value="Cromo">Cromo</option>
                        <option value="Veículos">Veículos</option>
                        <option value="Customizado">Customizado</option>
                      </select>
                    </label>
                    <RemoveBtn
                      label="Remover talento"
                      onClick={() =>
                        updateData({ talents: talents.filter(item => item.id !== talent.id) })
                      }
                    />
                  </div>
                  {talent.theme === 'Customizado' && (
                    <label className={`${LABEL_CLASS} mt-3 sm:max-w-xs`}>
                      Tema customizado
                      <input
                        type="text"
                        value={talent.customTheme || ''}
                        onChange={event =>
                          updateData({
                            talents: patchById(talents, talent.id, {
                              customTheme: event.target.value,
                            }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                  )}
                  <label className={`${LABEL_CLASS} mt-3`}>
                    Descrição
                    <textarea
                      rows={2}
                      value={talent.description}
                      onChange={event =>
                        updateData({
                          talents: patchById(talents, talent.id, {
                            description: event.target.value,
                          }),
                        })
                      }
                      className={`${FIELD_CLASS} resize-y`}
                    />
                  </label>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  };

  const renderCromoTab = () => {
    const isOverCapacity = chromeLoad > chromeCapacity;
    const barPct =
      chromeCapacity > 0
        ? Math.min(100, (chromeLoad / chromeCapacity) * 100)
        : chromeLoad > 0
          ? 100
          : 0;

    const leftMapLocations: PhantomBodyLocation[] = [
      'Córtex Frontal',
      'Braços',
      'Esqueleto',
      'Sistema Nervoso',
      'Pele',
    ];
    const rightMapLocations: PhantomBodyLocation[] = [
      'Cyberdeck',
      'Rosto',
      'Olhos',
      'Mãos',
      'Sistema Circulatório',
      'Pernas',
    ];

    const renderMapTile = (loc: PhantomBodyLocation) => {
      const list = chromeSlots.filter(slot => slot.location === loc);
      const activeCount = list.filter(slot => slot.name.trim() || Number(slot.category) > 0).length;
      return (
        <a
          key={loc}
          href={`#cromo-${loc.replace(/\s+/g, '-')}`}
          className="flex items-center justify-between gap-2 rounded-sm border border-[#e03c3c]/35 bg-[#12080d]/90 px-2.5 py-1.5 text-xs transition hover:border-[#4be7ff]"
        >
          <span className="font-semibold uppercase tracking-wide text-[#e8eef5]">{loc}</span>
          <span className="phantom-mono text-[11px] font-bold text-[#4be7ff]">
            {activeCount}/{list.length}
          </span>
        </a>
      );
    };

    return (
      <div className="grid gap-5">
        {/* Visão Anatômica (Estilo Cyberware Imagem 5) + Carga / Capacidade + Marcas de Ciberpsicose */}
        <section className={PANEL_CLASS}>
          <SectionHeading>Carga de Cromo, Anatomia & Ciberpsicose</SectionHeading>

          <div className="grid gap-5 lg:grid-cols-[1.25fr_0.95fr]">
            <div className="flex flex-col justify-between gap-4">
              <div>
                <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#ff7c73]">
                    Carga de cromo / Capacidade de cromo
                  </span>
                  <strong
                    className={`phantom-mono text-xl font-bold ${
                      isOverCapacity ? 'text-[#ff57ad]' : 'text-[#a8ff35]'
                    }`}
                  >
                    {chromeLoad} / {chromeCapacity}
                  </strong>
                </div>
                <div className="h-4 w-full overflow-hidden rounded-sm border border-white/20 bg-[#080408]">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isOverCapacity ? 'phantom-chrome-over' : 'phantom-chrome-safe'
                    }`}
                    style={{ width: `${barPct}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-[#9b8f99]">
                  Cada implante soma 2 × Categoria (exceto os marcados como Básico).
                </p>

                {chromeExcess > 0 && (
                  <div className="mt-4 rounded-sm border border-[#ff2e93]/55 bg-[#ff2e93]/12 p-3.5 text-xs text-[#ffd7ec]">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-[#ff73b9]">
                      <span>Excesso: {chromeExcess}</span>
                      <span>CD do teste de ciberpsicose: {cyberpsychosisDC}</span>
                    </div>
                    <p className="mt-2 font-semibold text-[#ffb3d9]">
                      Penalidades acumuladas (apenas referência visual):
                    </p>
                    <ul className="mt-1 space-y-1">
                      {activePenaltyTiers.map(tier => (
                        <li key={tier.label}>
                          <strong>{tier.label}:</strong> {tier.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className={SUBPANEL_CLASS}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#eaf0f6]">
                    Marcas de Ciberpsicose
                  </h3>
                  <span
                    className={`phantom-mono text-xs font-bold ${
                      psychosisCount >= 4 ? 'text-[#ff5959]' : 'text-[#bcc7d4]'
                    }`}
                  >
                    {psychosisCount} / 5
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {psychosisMarks.map((checked, idx) => {
                    const isRed = psychosisCount >= 4;
                    return (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`Marca de Ciberpsicose ${idx + 1}: ${checked ? 'marcada' : 'desmarcada'}`}
                        onClick={() => {
                          const next = [...psychosisMarks];
                          next[idx] = !next[idx];
                          updateData({ psychosisMarks: next });
                        }}
                        className={`grid size-10 place-items-center rounded-sm border text-sm font-bold transition ${
                          isRed
                            ? checked
                              ? 'border-[#ff4242] bg-[#ff3838]/30 text-[#ffd6d6] shadow-[0_0_12px_rgba(255,66,66,0.45)]'
                              : 'border-[#ff4242]/65 bg-[#ff3838]/12 text-[#ff8a8a]'
                            : checked
                              ? 'border-[#4be7ff] bg-[#4be7ff]/20 text-[#9cf2ff]'
                              : 'border-white/20 bg-[#0b0609] text-[#8a7f8a] hover:border-white/40'
                        }`}
                      >
                        {checked ? '✕' : idx + 1}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-[11px] text-[#9b8f99]">
                  Com 4 ou mais marcas, as caixas ficam vermelhas.
                </p>
              </div>
            </div>

            {/* Mapa anatômico Cyberpunk 2077 */}
            <div className="phantom-subpanel grid grid-cols-1 items-center gap-3 p-3.5 sm:grid-cols-[1fr_110px_1fr]">
              <div className="flex flex-col gap-1.5">{leftMapLocations.map(renderMapTile)}</div>
              <svg
                viewBox="0 0 110 210"
                className="mx-auto hidden h-48 w-28 sm:block"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="phantomBodyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff5b52" stopOpacity="0.6" />
                    <stop offset="50%" stopColor="#4be7ff" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#e03c3c" stopOpacity="0.35" />
                  </linearGradient>
                </defs>
                <circle cx="55" cy="24" r="13" stroke="url(#phantomBodyGrad)" strokeWidth="1.8" />
                <path
                  d="M34 52c0-7 9-12 21-12s21 5 21 12l10 38-8 3-7-28-3 44 10 82h-9l-10-64h-8l-10 64h-9l10-82-3-44-7 28-8-3 10-38Z"
                  fill="rgba(224,60,60,0.08)"
                  stroke="url(#phantomBodyGrad)"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path d="M55 44v60M42 62h26M45 78h20" stroke="#4be7ff" strokeOpacity="0.4" strokeWidth="1" />
              </svg>
              <div className="flex flex-col gap-1.5">{rightMapLocations.map(renderMapTile)}</div>
            </div>
          </div>
        </section>

        {/* Locais do corpo */}
        {PHANTOM_BODY_LOCATIONS.map(({ location }) => {
          const slots = chromeSlots.filter(slot => slot.location === location);
          return (
            <section key={location} id={`cromo-${location.replace(/\s+/g, '-')}`} className={PANEL_CLASS}>
              <SectionHeading
                action={
                  <AddBtn onClick={() => addExtraChromeSlot(location)}>
                    Adicionar slot extra
                  </AddBtn>
                }
              >
                {location} ({slots.length} slot{slots.length === 1 ? '' : 's'})
              </SectionHeading>

              <div className="grid gap-3">
                {slots.map((slot, index) => {
                  const cat = Math.max(0, Number(slot.category) || 0);
                  const minAttrRequired = CHROME_CATEGORY_MIN_ATTR[cat];
                  const selectedAttrVal =
                    slot.keyAttribute === 'Customizado'
                      ? Number(slot.customKeyAttrValue) || 0
                      : attrs[slot.keyAttribute];
                  const attrMismatch =
                    Boolean(minAttrRequired) && cat > 0 && selectedAttrVal < minAttrRequired;

                  return (
                    <article key={slot.id} className={SUBPANEL_CLASS}>
                      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                        <span className="phantom-mono text-[11px] font-bold uppercase tracking-wider text-[#4be7ff]">
                          {location} · Slot {index + 1}
                          {slot.isExtra ? ' (Extra)' : ''}
                        </span>
                        <div className="flex flex-wrap items-center gap-3">
                          <label className="flex cursor-pointer items-center gap-1.5 text-xs text-[#eaf0f6]">
                            <input
                              type="checkbox"
                              checked={slot.isBasic}
                              onChange={event =>
                                updateChromeSlot(slot.id, { isBasic: event.target.checked })
                              }
                              className="size-4 accent-[#4be7ff]"
                            />
                            Básico
                          </label>
                          {slot.isExtra && (
                            <RemoveBtn
                              label="Remover slot extra"
                              onClick={() => removeChromeSlot(slot.id)}
                            />
                          )}
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <label className={LABEL_CLASS}>
                          Nome
                          <input
                            type="text"
                            value={slot.name}
                            placeholder="Vazio"
                            onChange={event =>
                              updateChromeSlot(slot.id, { name: event.target.value })
                            }
                            className={FIELD_CLASS}
                          />
                        </label>

                        <label className={LABEL_CLASS}>
                          <span className="flex flex-wrap items-center justify-between gap-1">
                            <span>Categoria</span>
                            <span
                              title="Cat. 2 pede 4 · Cat. 3 pede 8 · Cat. 4 pede 13 · Cat. 5 pede 18"
                              className="text-[10px] font-normal normal-case text-[#9b8f99]"
                            >
                              {minAttrRequired
                                ? `Req. atributo: ${minAttrRequired}`
                                : 'Cat. 2→4 · 3→8 · 4→13 · 5→18'}
                            </span>
                          </span>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              value={slot.category}
                              onChange={event =>
                                updateChromeSlot(slot.id, { category: Number(event.target.value) })
                              }
                              className={`${FIELD_CLASS} phantom-mono`}
                            />
                            <LimitHint
                              text={`Requisito: ${minAttrRequired}`}
                              active={attrMismatch}
                            />
                          </div>
                        </label>

                        <label className={LABEL_CLASS}>
                          Atributo-chave
                          <select
                            value={slot.keyAttribute}
                            onChange={event =>
                              updateChromeSlot(slot.id, {
                                keyAttribute: event.target.value as PhantomChromeSlot['keyAttribute'],
                              })
                            }
                            className={FIELD_CLASS}
                          >
                            {PHANTOM_ATTRIBUTE_FIELDS.map(field => (
                              <option key={field.key} value={field.key}>
                                {field.label} ({attrs[field.key]})
                              </option>
                            ))}
                            <option value="Customizado">Customizado</option>
                          </select>
                        </label>

                        {slot.keyAttribute === 'Customizado' ? (
                          <label className={LABEL_CLASS}>
                            Valor fixo (customizado)
                            <input
                              type="number"
                              value={slot.customKeyAttrValue ?? 1}
                              onChange={event =>
                                updateChromeSlot(slot.id, {
                                  customKeyAttrValue: Number(event.target.value),
                                })
                              }
                              className={`${FIELD_CLASS} phantom-mono`}
                            />
                          </label>
                        ) : (
                          <label className={LABEL_CLASS}>
                            Tipo
                            <select
                              value={slot.mode}
                              onChange={event =>
                                updateChromeSlot(slot.id, {
                                  mode: event.target.value as PhantomChromeSlot['mode'],
                                })
                              }
                              className={FIELD_CLASS}
                            >
                              <option value="Passivo">Passivo</option>
                              <option value="Ativo">Ativo</option>
                              <option value="Passivo e ativo">Passivo e ativo</option>
                            </select>
                          </label>
                        )}
                      </div>

                      <div className="mt-3 grid gap-3 sm:grid-cols-3">
                        {slot.keyAttribute === 'Customizado' && (
                          <label className={LABEL_CLASS}>
                            Tipo
                            <select
                              value={slot.mode}
                              onChange={event =>
                                updateChromeSlot(slot.id, {
                                  mode: event.target.value as PhantomChromeSlot['mode'],
                                })
                              }
                              className={FIELD_CLASS}
                            >
                              <option value="Passivo">Passivo</option>
                              <option value="Ativo">Ativo</option>
                              <option value="Passivo e ativo">Passivo e ativo</option>
                            </select>
                          </label>
                        )}
                        <label className={LABEL_CLASS}>
                          Ação
                          <input
                            type="text"
                            value={slot.actionType}
                            onChange={event =>
                              updateChromeSlot(slot.id, { actionType: event.target.value })
                            }
                            className={FIELD_CLASS}
                          />
                        </label>
                        <label className={LABEL_CLASS}>
                          RAM
                          <input
                            type="text"
                            value={slot.ram}
                            onChange={event =>
                              updateChromeSlot(slot.id, { ram: event.target.value })
                            }
                            className={`${FIELD_CLASS} phantom-mono`}
                          />
                        </label>
                        <label
                          className={`${LABEL_CLASS} ${
                            slot.keyAttribute === 'Customizado' ? 'sm:col-span-3' : ''
                          }`}
                        >
                          Efeito
                          <input
                            type="text"
                            value={slot.effect}
                            onChange={event =>
                              updateData({
                                chromeSlots: patchById(chromeSlots, slot.id, {
                                  effect: event.target.value,
                                }),
                              })
                            }
                            className={FIELD_CLASS}
                          />
                        </label>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    );
  };

  const renderNetrunningTab = () => (
    <div className="grid gap-5">
      <section className={PANEL_CLASS}>
        <SectionHeading
          action={
            <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#ff7c73]">
              Bônus manual CD
              <input
                type="number"
                aria-label="Bônus manual na CD dos hacks"
                value={data.hackDCBonus ?? 0}
                onChange={event => updateData({ hackDCBonus: Number(event.target.value) })}
                className="phantom-field phantom-mono w-20 rounded-sm border px-2 py-1 text-center text-xs"
              />
            </label>
          }
        >
          Cyberdeck de Netrunner
        </SectionHeading>

        {cyberdeckCategory <= 0 && (
          <p className="mb-4 rounded-sm border border-[#e03c3c]/35 bg-[#0c070a] px-3.5 py-2.5 text-xs text-[#bcc7d4]">
            Hacks rápidos e de combate exigem um Cyberdeck de Netrunner
          </p>
        )}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className={SUBPANEL_CLASS}>
            <span className="text-[11px] font-bold uppercase text-[#ff7c73]">Slots de hack</span>
            <p className="phantom-mono mt-1 text-2xl font-bold text-[#4be7ff]">
              {installedHacks.length} / {totalHackSlots}
            </p>
            <p className="mt-1 text-[11px] text-[#9b8f99]">
              Base Cyberdeck C{cyberdeckCategory || 0}: {cyberdeckCategory > 0 ? totalHackSlots - (data.extraHackSlots || 0) : 0}
              {(data.extraHackSlots || 0) > 0 ? ` + ${data.extraHackSlots} extra(s)` : ''}
            </p>
          </div>
          <div className={SUBPANEL_CLASS}>
            <span className="text-[11px] font-bold uppercase text-[#ff7c73]">Hacks sustentados</span>
            <p className="phantom-mono mt-1 text-2xl font-bold text-[#f6b82d]">{sustainedHacks}</p>
            <p className="mt-1 text-[11px] text-[#9b8f99]">Ao mesmo tempo</p>
          </div>
          <div className={SUBPANEL_CLASS}>
            <span className="text-[11px] font-bold uppercase text-[#ff7c73]">CD dos hacks</span>
            <p className="phantom-mono mt-1 text-2xl font-bold text-[#ff73b9]">{hackDC}</p>
            <p className="mt-1 text-[11px] text-[#9b8f99]">10 + (C × 2) + bônus</p>
          </div>
          <div className={SUBPANEL_CLASS}>
            <span className="text-[11px] font-bold uppercase text-[#ff7c73]">Daemons carregados</span>
            <p className="phantom-mono mt-1 text-2xl font-bold text-[#eaf0f6]">
              {daemons.length} / até {maxDaemons}
            </p>
            <p className="mt-1 text-[11px] text-[#9b8f99]">
              {cyberdeckCategory > 0 ? `Cyberdeck Cat. ${cyberdeckCategory}` : '1 sem Cyberdeck'}
            </p>
          </div>
        </div>
      </section>

      {/* Hacks instalados */}
      <section className={PANEL_CLASS}>
        <SectionHeading
          action={
            <div className="flex flex-wrap items-center gap-2">
              <LimitHint
                text={`Acima dos slots (${installedHacks.length}/${totalHackSlots})`}
                active={installedHacks.length > totalHackSlots}
              />
              <button
                type="button"
                onClick={() => updateData({ extraHackSlots: (Number(data.extraHackSlots) || 0) + 1 })}
                className="inline-flex items-center gap-1 rounded-sm border border-[#f6b82d]/45 bg-[#f6b82d]/10 px-3 py-1.5 text-xs font-semibold uppercase text-[#fbd370] hover:bg-[#f6b82d]/20"
              >
                <Plus size={14} /> Slot extra ({data.extraHackSlots || 0})
              </button>
              <AddBtn
                onClick={() => {
                  const hack: PhantomHack = {
                    id: crypto.randomUUID(),
                    name: '',
                    type: 'Combate',
                    actionType: 'Ação primária',
                    ram: '1',
                    effect: '',
                  };
                  updateData({ installedHacks: [...installedHacks, hack] });
                }}
              >
                Adicionar hack instalado
              </AddBtn>
            </div>
          }
        >
          Hacks instalados ({installedHacks.length} / {totalHackSlots} slots)
        </SectionHeading>
        {installedHacks.length === 0 ? (
          <p className="rounded-sm border border-dashed border-[#e03c3c]/30 p-4 text-sm text-[#9b8f99]">
            Nenhum hack instalado. Adicione um hack acima ou instale da biblioteca abaixo.
          </p>
        ) : (
          <div className="grid gap-3">
            {installedHacks.map((hack, idx) => (
              <article key={hack.id} className={SUBPANEL_CLASS}>
                <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase text-[#4be7ff]">
                  <span className="phantom-mono">Slot {idx + 1}</span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_90px_auto] lg:items-end">
                  <label className={LABEL_CLASS}>
                    Nome
                    <input
                      type="text"
                      value={hack.name}
                      onChange={event =>
                        updateData({
                          installedHacks: patchById(installedHacks, hack.id, {
                            name: event.target.value,
                          }),
                        })
                      }
                      className={FIELD_CLASS}
                    />
                  </label>
                  <label className={LABEL_CLASS}>
                    Tipo
                    <input
                      type="text"
                      value={hack.type}
                      onChange={event =>
                        updateData({
                          installedHacks: patchById(installedHacks, hack.id, {
                            type: event.target.value,
                          }),
                        })
                      }
                      className={FIELD_CLASS}
                    />
                  </label>
                  <label className={LABEL_CLASS}>
                    Ação
                    <input
                      type="text"
                      value={hack.actionType}
                      onChange={event =>
                        updateData({
                          installedHacks: patchById(installedHacks, hack.id, {
                            actionType: event.target.value,
                          }),
                        })
                      }
                      className={FIELD_CLASS}
                    />
                  </label>
                  <label className={LABEL_CLASS}>
                    RAM
                    <input
                      type="text"
                      value={hack.ram}
                      onChange={event =>
                        updateData({
                          installedHacks: patchById(installedHacks, hack.id, {
                            ram: event.target.value,
                          }),
                        })
                      }
                      className={`${FIELD_CLASS} phantom-mono`}
                    />
                  </label>
                  <RemoveBtn
                    label="Remover hack instalado"
                    onClick={() =>
                      updateData({
                        installedHacks: installedHacks.filter(item => item.id !== hack.id),
                      })
                    }
                  />
                </div>
                <label className={`${LABEL_CLASS} mt-3`}>
                  Efeito
                  <textarea
                    rows={2}
                    value={hack.effect}
                    onChange={event =>
                      updateData({
                        installedHacks: patchById(installedHacks, hack.id, {
                          effect: event.target.value,
                        }),
                      })
                    }
                    className={`${FIELD_CLASS} resize-y`}
                  />
                </label>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Biblioteca de hacks */}
      <section className={PANEL_CLASS}>
        <SectionHeading
          action={
            <AddBtn
              onClick={() => {
                const hack: PhantomHack = {
                  id: crypto.randomUUID(),
                  name: '',
                  type: 'Combate',
                  actionType: 'Ação primária',
                  ram: '1',
                  effect: '',
                };
                updateData({ hackLibrary: [...hackLibrary, hack] });
              }}
            >
              Adicionar à biblioteca
            </AddBtn>
          }
        >
          Biblioteca de hacks ({hackLibrary.length})
        </SectionHeading>
        {hackLibrary.length === 0 ? (
          <p className="rounded-sm border border-dashed border-[#e03c3c]/30 p-4 text-sm text-[#9b8f99]">
            Nenhum hack guardado na biblioteca.
          </p>
        ) : (
          <div className="grid gap-3">
            {hackLibrary.map(hack => (
              <article key={hack.id} className={SUBPANEL_CLASS}>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_90px_auto_auto] lg:items-end">
                  <label className={LABEL_CLASS}>
                    Nome
                    <input
                      type="text"
                      value={hack.name}
                      onChange={event =>
                        updateData({
                          hackLibrary: patchById(hackLibrary, hack.id, {
                            name: event.target.value,
                          }),
                        })
                      }
                      className={FIELD_CLASS}
                    />
                  </label>
                  <label className={LABEL_CLASS}>
                    Tipo
                    <input
                      type="text"
                      value={hack.type}
                      onChange={event =>
                        updateData({
                          hackLibrary: patchById(hackLibrary, hack.id, {
                            type: event.target.value,
                          }),
                        })
                      }
                      className={FIELD_CLASS}
                    />
                  </label>
                  <label className={LABEL_CLASS}>
                    Ação
                    <input
                      type="text"
                      value={hack.actionType}
                      onChange={event =>
                        updateData({
                          hackLibrary: patchById(hackLibrary, hack.id, {
                            actionType: event.target.value,
                          }),
                        })
                      }
                      className={FIELD_CLASS}
                    />
                  </label>
                  <label className={LABEL_CLASS}>
                    RAM
                    <input
                      type="text"
                      value={hack.ram}
                      onChange={event =>
                        updateData({
                          hackLibrary: patchById(hackLibrary, hack.id, { ram: event.target.value }),
                        })
                      }
                      className={`${FIELD_CLASS} phantom-mono`}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => installHackFromLibrary(hack)}
                    className="rounded-sm border border-[#4be7ff]/50 bg-[#4be7ff]/15 px-3 py-2 text-xs font-semibold uppercase text-[#7bf0ff] hover:bg-[#4be7ff]/30"
                  >
                    Instalar
                  </button>
                  <RemoveBtn
                    label="Remover hack da biblioteca"
                    onClick={() =>
                      updateData({ hackLibrary: hackLibrary.filter(item => item.id !== hack.id) })
                    }
                  />
                </div>
                <label className={`${LABEL_CLASS} mt-3`}>
                  Efeito
                  <textarea
                    rows={2}
                    value={hack.effect}
                    onChange={event =>
                      updateData({
                        hackLibrary: patchById(hackLibrary, hack.id, {
                          effect: event.target.value,
                        }),
                      })
                    }
                    className={`${FIELD_CLASS} resize-y`}
                  />
                </label>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Daemons */}
      <section className={PANEL_CLASS}>
        <SectionHeading
          action={
            <div className="flex flex-wrap items-center gap-2">
              <LimitHint
                text={`Acima de ${maxDaemons} daemon(s)`}
                active={daemons.length > maxDaemons}
              />
              <AddBtn
                onClick={() => {
                  const daemon: PhantomDaemon = {
                    id: crypto.randomUUID(),
                    name: '',
                    ram: '1',
                    effect: '',
                    usedInDive: false,
                  };
                  updateData({ daemons: [...daemons, daemon] });
                }}
              >
                Adicionar daemon
              </AddBtn>
            </div>
          }
        >
          Daemons ({daemons.length} / até {maxDaemons})
        </SectionHeading>
        {daemons.length === 0 ? (
          <p className="rounded-sm border border-dashed border-[#e03c3c]/30 p-4 text-sm text-[#9b8f99]">
            Nenhum daemon carregado.
          </p>
        ) : (
          <div className="grid gap-3">
            {daemons.map(daemon => (
              <article key={daemon.id} className={SUBPANEL_CLASS}>
                <div className="grid gap-3 sm:grid-cols-[1.5fr_100px_auto_auto] sm:items-end">
                  <label className={LABEL_CLASS}>
                    Nome
                    <input
                      type="text"
                      value={daemon.name}
                      onChange={event =>
                        updateData({
                          daemons: patchById(daemons, daemon.id, { name: event.target.value }),
                        })
                      }
                      className={FIELD_CLASS}
                    />
                  </label>
                  <label className={LABEL_CLASS}>
                    RAM
                    <input
                      type="text"
                      value={daemon.ram}
                      onChange={event =>
                        updateData({
                          daemons: patchById(daemons, daemon.id, { ram: event.target.value }),
                        })
                      }
                      className={`${FIELD_CLASS} phantom-mono`}
                    />
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 pb-2 text-xs font-semibold text-[#eaf0f6]">
                    <input
                      type="checkbox"
                      checked={daemon.usedInDive}
                      onChange={event =>
                        updateData({
                          daemons: patchById(daemons, daemon.id, {
                            usedInDive: event.target.checked,
                          }),
                        })
                      }
                      className="size-4 accent-[#4be7ff]"
                    />
                    Usado neste mergulho
                  </label>
                  <RemoveBtn
                    label="Remover daemon"
                    onClick={() =>
                      updateData({ daemons: daemons.filter(item => item.id !== daemon.id) })
                    }
                  />
                </div>
                <label className={`${LABEL_CLASS} mt-3`}>
                  Efeito
                  <textarea
                    rows={2}
                    value={daemon.effect}
                    onChange={event =>
                      updateData({
                        daemons: patchById(daemons, daemon.id, { effect: event.target.value }),
                      })
                    }
                    className={`${FIELD_CLASS} resize-y`}
                  />
                </label>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );

  const renderEquipamentoTab = () => {
    const inventory = data.inventory || [];
    const weapons = data.weapons || [];
    const armor = data.armor || { name: '', category: 1 as PhantomItemCategory, bonus: '' };
    const consumables = data.consumables || [];
    const drones = data.drones || [];
    const vehicles = data.vehicles || [];

    return (
      <div className="grid gap-5">
        {/* Eddies + Armadura */}
        <section className="grid gap-5 lg:grid-cols-[0.7fr_1.3fr]">
          <article className={PANEL_CLASS}>
            <SectionHeading>Saldo</SectionHeading>
            <label className={LABEL_CLASS}>
              Eddies (€$)
              <input
                type="number"
                value={data.eddies ?? 0}
                onChange={event => updateData({ eddies: Number(event.target.value) })}
                className={`${FIELD_CLASS} phantom-mono text-lg font-bold text-[#f6b82d]`}
              />
            </label>
          </article>

          <article className={PANEL_CLASS}>
            <SectionHeading>Armadura</SectionHeading>
            <div className="grid gap-3 sm:grid-cols-[1.4fr_120px_1fr]">
              <label className={LABEL_CLASS}>
                Nome
                <input
                  type="text"
                  value={armor.name}
                  onChange={event => updateData({ armor: { ...armor, name: event.target.value } })}
                  className={FIELD_CLASS}
                />
              </label>
              <CategorySelect
                value={armor.category || 1}
                onChange={category => updateData({ armor: { ...armor, category } })}
              />
              <label className={LABEL_CLASS}>
                Bônus
                <input
                  type="text"
                  value={armor.bonus}
                  onChange={event => updateData({ armor: { ...armor, bonus: event.target.value } })}
                  className={FIELD_CLASS}
                />
              </label>
            </div>
          </article>
        </section>

        {/* Armas */}
        <section className={PANEL_CLASS}>
          <SectionHeading
            action={
              <AddBtn
                onClick={() => {
                  const weapon: PhantomWeapon = {
                    id: crypto.randomUUID(),
                    name: '',
                    type: '',
                    category: 1,
                    damage: '',
                    range: '',
                    properties: '',
                  };
                  updateData({ weapons: [...weapons, weapon] });
                }}
              >
                Adicionar arma
              </AddBtn>
            }
          >
            Armas ({weapons.length})
          </SectionHeading>
          {weapons.length === 0 ? (
            <p className="rounded-sm border border-dashed border-[#e03c3c]/30 p-4 text-sm text-[#9b8f99]">
              Nenhuma arma registrada.
            </p>
          ) : (
            <div className="grid gap-3">
              {weapons.map(weapon => (
                <article key={weapon.id} className={SUBPANEL_CLASS}>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_115px_1fr_1fr_auto] lg:items-end">
                    <label className={LABEL_CLASS}>
                      Nome
                      <input
                        type="text"
                        value={weapon.name}
                        onChange={event =>
                          updateData({
                            weapons: patchById(weapons, weapon.id, { name: event.target.value }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                    <label className={LABEL_CLASS}>
                      Tipo
                      <input
                        type="text"
                        value={weapon.type}
                        onChange={event =>
                          updateData({
                            weapons: patchById(weapons, weapon.id, { type: event.target.value }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                    <CategorySelect
                      value={weapon.category || 1}
                      onChange={category =>
                        updateData({ weapons: patchById(weapons, weapon.id, { category }) })
                      }
                    />
                    <label className={LABEL_CLASS}>
                      Dano
                      <input
                        type="text"
                        value={weapon.damage}
                        onChange={event =>
                          updateData({
                            weapons: patchById(weapons, weapon.id, { damage: event.target.value }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                    <label className={LABEL_CLASS}>
                      Alcance
                      <input
                        type="text"
                        value={weapon.range}
                        onChange={event =>
                          updateData({
                            weapons: patchById(weapons, weapon.id, { range: event.target.value }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                    <RemoveBtn
                      label="Remover arma"
                      onClick={() =>
                        updateData({ weapons: weapons.filter(item => item.id !== weapon.id) })
                      }
                    />
                  </div>
                  <label className={`${LABEL_CLASS} mt-3`}>
                    Propriedades
                    <input
                      type="text"
                      value={weapon.properties}
                      onChange={event =>
                        updateData({
                          weapons: patchById(weapons, weapon.id, {
                            properties: event.target.value,
                          }),
                        })
                      }
                      className={FIELD_CLASS}
                    />
                  </label>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Consumíveis */}
        <section className={PANEL_CLASS}>
          <SectionHeading
            action={
              <AddBtn
                onClick={() => {
                  const entry: PhantomConsumable = {
                    id: crypto.randomUUID(),
                    name: '',
                    quantity: 1,
                    effect: '',
                  };
                  updateData({ consumables: [...consumables, entry] });
                }}
              >
                Adicionar consumível
              </AddBtn>
            }
          >
            Consumíveis ({consumables.length})
          </SectionHeading>
          {consumables.length === 0 ? (
            <p className="rounded-sm border border-dashed border-[#e03c3c]/30 p-4 text-sm text-[#9b8f99]">
              Nenhum consumível registrado.
            </p>
          ) : (
            <div className="grid gap-3">
              {consumables.map(entry => (
                <article key={entry.id} className={SUBPANEL_CLASS}>
                  <div className="grid gap-3 sm:grid-cols-[1.3fr_110px_1.5fr_auto] sm:items-end">
                    <label className={LABEL_CLASS}>
                      Nome
                      <input
                        type="text"
                        value={entry.name}
                        onChange={event =>
                          updateData({
                            consumables: patchById(consumables, entry.id, {
                              name: event.target.value,
                            }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                    <label className={LABEL_CLASS}>
                      Quantidade
                      <input
                        type="number"
                        value={entry.quantity}
                        onChange={event =>
                          updateData({
                            consumables: patchById(consumables, entry.id, {
                              quantity: Number(event.target.value),
                            }),
                          })
                        }
                        className={`${FIELD_CLASS} phantom-mono`}
                      />
                    </label>
                    <label className={LABEL_CLASS}>
                      Efeito
                      <input
                        type="text"
                        value={entry.effect}
                        onChange={event =>
                          updateData({
                            consumables: patchById(consumables, entry.id, {
                              effect: event.target.value,
                            }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                    <RemoveBtn
                      label="Remover consumível"
                      onClick={() =>
                        updateData({
                          consumables: consumables.filter(item => item.id !== entry.id),
                        })
                      }
                    />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Drones e Torretas */}
        <section className={PANEL_CLASS}>
          <SectionHeading
            action={
              <AddBtn
                onClick={() => {
                  const drone: PhantomDrone = {
                    id: crypto.randomUUID(),
                    name: '',
                    category: 1,
                    currentPV: 10,
                    maxPV: 10,
                    defense: 10,
                    attack: '',
                  };
                  updateData({ drones: [...drones, drone] });
                }}
              >
                Adicionar drone / torreta
              </AddBtn>
            }
          >
            Drones e Torretas ({drones.length})
          </SectionHeading>
          {drones.length === 0 ? (
            <p className="rounded-sm border border-dashed border-[#e03c3c]/30 p-4 text-sm text-[#9b8f99]">
              Nenhum drone ou torreta registrado.
            </p>
          ) : (
            <div className="grid gap-3">
              {drones.map(drone => (
                <article key={drone.id} className={SUBPANEL_CLASS}>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.3fr_115px_100px_100px_100px_1.3fr_auto] lg:items-end">
                    <label className={LABEL_CLASS}>
                      Nome
                      <input
                        type="text"
                        value={drone.name}
                        onChange={event =>
                          updateData({
                            drones: patchById(drones, drone.id, { name: event.target.value }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                    <CategorySelect
                      value={drone.category || 1}
                      onChange={category =>
                        updateData({ drones: patchById(drones, drone.id, { category }) })
                      }
                    />
                    <label className={LABEL_CLASS}>
                      PV atual
                      <input
                        type="number"
                        value={drone.currentPV}
                        onChange={event =>
                          updateData({
                            drones: patchById(drones, drone.id, {
                              currentPV: Number(event.target.value),
                            }),
                          })
                        }
                        className={`${FIELD_CLASS} phantom-mono`}
                      />
                    </label>
                    <label className={LABEL_CLASS}>
                      PV máximo
                      <input
                        type="number"
                        value={drone.maxPV}
                        onChange={event =>
                          updateData({
                            drones: patchById(drones, drone.id, {
                              maxPV: Number(event.target.value),
                            }),
                          })
                        }
                        className={`${FIELD_CLASS} phantom-mono`}
                      />
                    </label>
                    <label className={LABEL_CLASS}>
                      Defesa
                      <input
                        type="number"
                        value={drone.defense}
                        onChange={event =>
                          updateData({
                            drones: patchById(drones, drone.id, {
                              defense: Number(event.target.value),
                            }),
                          })
                        }
                        className={`${FIELD_CLASS} phantom-mono`}
                      />
                    </label>
                    <label className={LABEL_CLASS}>
                      Ataque
                      <input
                        type="text"
                        value={drone.attack}
                        onChange={event =>
                          updateData({
                            drones: patchById(drones, drone.id, { attack: event.target.value }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                    <RemoveBtn
                      label="Remover drone"
                      onClick={() =>
                        updateData({ drones: drones.filter(item => item.id !== drone.id) })
                      }
                    />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Inventário Geral */}
        <section className={PANEL_CLASS}>
          <SectionHeading
            action={
              <AddBtn
                onClick={() => {
                  const item: PhantomInventoryItem = {
                    id: crypto.randomUUID(),
                    name: '',
                    category: 1,
                    description: '',
                  };
                  updateData({ inventory: [...inventory, item] });
                }}
              >
                Adicionar item
              </AddBtn>
            }
          >
            Inventário ({inventory.length})
          </SectionHeading>
          {inventory.length === 0 ? (
            <p className="rounded-sm border border-dashed border-[#e03c3c]/30 p-4 text-sm text-[#9b8f99]">
              Nenhum item no inventário.
            </p>
          ) : (
            <div className="grid gap-3">
              {inventory.map(item => (
                <article key={item.id} className={SUBPANEL_CLASS}>
                  <div className="grid gap-3 sm:grid-cols-[1.3fr_120px_1.5fr_auto] sm:items-end">
                    <label className={LABEL_CLASS}>
                      Nome
                      <input
                        type="text"
                        value={item.name}
                        onChange={event =>
                          updateData({
                            inventory: patchById(inventory, item.id, { name: event.target.value }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                    <CategorySelect
                      value={item.category || 1}
                      onChange={category =>
                        updateData({ inventory: patchById(inventory, item.id, { category }) })
                      }
                    />
                    <label className={LABEL_CLASS}>
                      Descrição / Notas
                      <input
                        type="text"
                        value={item.description}
                        onChange={event =>
                          updateData({
                            inventory: patchById(inventory, item.id, {
                              description: event.target.value,
                            }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                    <RemoveBtn
                      label="Remover item"
                      onClick={() =>
                        updateData({ inventory: inventory.filter(entry => entry.id !== item.id) })
                      }
                    />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Veículos */}
        <section className={PANEL_CLASS}>
          <SectionHeading
            action={
              <AddBtn
                onClick={() => {
                  const vehicle: PhantomVehicle = {
                    id: crypto.randomUUID(),
                    name: '',
                    vehicleType: '',
                    category: 1,
                    currentPV: 0,
                    maxPV: 0,
                    defense: 0,
                    movement: 0,
                    armor: 0,
                    seats: 0,
                    security: 0,
                    refinements: {
                      engine: { value: 0, category: 1 },
                      armor: { value: 0, category: 1 },
                      wheels: { value: 0, category: 1 },
                      structure: { value: 0, category: 1 },
                      electronics: { value: 0, category: 1 },
                      security: { value: 0, category: 1 },
                    },
                    customMods: [],
                    mountedWeapons: [],
                    notes: '',
                  };
                  updateData({ vehicles: [...vehicles, vehicle] });
                }}
              >
                Adicionar veículo
              </AddBtn>
            }
          >
            Veículos ({vehicles.length})
          </SectionHeading>

          {vehicles.length === 0 ? (
            <p className="rounded-sm border border-dashed border-[#e03c3c]/30 p-4 text-sm text-[#9b8f99]">
              Nenhum veículo registrado.
            </p>
          ) : (
            <div className="grid gap-4">
              {vehicles.map(vehicle => (
                <article key={vehicle.id} className={SUBPANEL_CLASS}>
                  <div className="mb-4 grid gap-3 sm:grid-cols-[1.4fr_1fr_120px_auto] sm:items-end">
                    <label className={LABEL_CLASS}>
                      Nome / Modelo
                      <input
                        type="text"
                        value={vehicle.name}
                        onChange={event =>
                          updateData({
                            vehicles: patchById(vehicles, vehicle.id, { name: event.target.value }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                    <label className={LABEL_CLASS}>
                      Tipo de veículo
                      <input
                        type="text"
                        placeholder="Ex.: Moto, Carro, Aerocarro"
                        value={vehicle.vehicleType}
                        onChange={event =>
                          updateData({
                            vehicles: patchById(vehicles, vehicle.id, {
                              vehicleType: event.target.value,
                            }),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </label>
                    <CategorySelect
                      value={vehicle.category || 1}
                      onChange={category =>
                        updateData({
                          vehicles: patchById(vehicles, vehicle.id, { category }),
                        })
                      }
                    />
                    <RemoveBtn
                      label="Remover veículo"
                      onClick={() =>
                        updateData({ vehicles: vehicles.filter(item => item.id !== vehicle.id) })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    {(
                      [
                        ['maxPV', 'PV máximo'],
                        ['defense', 'Defesa'],
                        ['movement', 'Deslocamento (m)'],
                        ['armor', 'Blindagem'],
                        ['seats', 'Assentos'],
                        ['security', 'Segurança'],
                      ] as const
                    ).map(([key, label]) => (
                      <label key={key} className={LABEL_CLASS}>
                        {label}
                        <input
                          type="number"
                          value={vehicle[key]}
                          onChange={event =>
                            updateData({
                              vehicles: patchById(vehicles, vehicle.id, {
                                [key]: Number(event.target.value),
                              }),
                            })
                          }
                          className={`${FIELD_CLASS} phantom-mono`}
                        />
                      </label>
                    ))}
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <label className={LABEL_CLASS}>
                      PV atual
                      <input
                        type="number"
                        value={vehicle.currentPV}
                        onChange={event =>
                          updateData({
                            vehicles: patchById(vehicles, vehicle.id, {
                              currentPV: Number(event.target.value),
                            }),
                          })
                        }
                        className={`${FIELD_CLASS} phantom-mono`}
                      />
                    </label>
                    <div className="flex flex-col justify-end gap-1.5 sm:col-span-2">
                      <span className="phantom-mono text-xs font-semibold text-[#bcc7d4]">
                        Integridade: {vehicle.currentPV} / {vehicle.maxPV}
                      </span>
                      <div className="h-3 w-full overflow-hidden rounded-sm border border-white/15 bg-[#080408]">
                        <div
                          className="phantom-pv-bar h-full transition-all"
                          style={{
                            width: `${
                              vehicle.maxPV > 0
                                ? Math.max(0, Math.min(100, (vehicle.currentPV / vehicle.maxPV) * 100))
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-white/10 pt-3">
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#ff7c73]">
                      Modificações / Refinos
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {(
                        [
                          ['engine', 'Motor'],
                          ['armor', 'Blindagem'],
                          ['wheels', 'Pneus e Rodas'],
                          ['structure', 'Reforço Estrutural'],
                          ['electronics', 'Eletrônica'],
                          ['security', 'Segurança'],
                        ] as const
                      ).map(([modKey, label]) => {
                        const mod = vehicle.refinements[modKey];
                        return (
                          <div
                            key={modKey}
                            className="grid grid-cols-[1fr_105px] items-end gap-2 rounded-sm border border-[#e03c3c]/25 bg-[#0b0609] p-2.5"
                          >
                            <label className={LABEL_CLASS}>
                              {label}
                              <input
                                type="number"
                                value={mod.value}
                                onChange={event =>
                                  updateData({
                                    vehicles: patchById(vehicles, vehicle.id, {
                                      refinements: {
                                        ...vehicle.refinements,
                                        [modKey]: {
                                          ...mod,
                                          value: Number(event.target.value),
                                        },
                                      },
                                    }),
                                  })
                                }
                                className={`${FIELD_CLASS} phantom-mono`}
                              />
                            </label>
                            <CategorySelect
                              value={mod.category}
                              onChange={category =>
                                updateData({
                                  vehicles: patchById(vehicles, vehicle.id, {
                                    refinements: {
                                      ...vehicle.refinements,
                                      [modKey]: { ...mod, category },
                                    },
                                  }),
                                })
                              }
                            />
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#ff7c73]">
                        Outras modificações
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const customMod: PhantomVehicleMod = {
                            id: crypto.randomUUID(),
                            name: '',
                            category: 1,
                            description: '',
                          };
                          updateData({
                            vehicles: patchById(vehicles, vehicle.id, {
                              customMods: [...(vehicle.customMods || []), customMod],
                            }),
                          });
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#4be7ff]"
                      >
                        <Plus size={13} /> Modificação
                      </button>
                    </div>
                    {(vehicle.customMods || []).map(mod => (
                      <div
                        key={mod.id}
                        className="mt-2 grid gap-2 sm:grid-cols-[1fr_115px_1.5fr_auto] sm:items-end"
                      >
                        <input
                          type="text"
                          aria-label="Nome da modificação"
                          placeholder="Modificação"
                          value={mod.name}
                          onChange={event =>
                            updateData({
                              vehicles: patchById(vehicles, vehicle.id, {
                                customMods: patchById(vehicle.customMods, mod.id, {
                                  name: event.target.value,
                                }),
                              }),
                            })
                          }
                          className={FIELD_CLASS}
                        />
                        <CategorySelect
                          label="Cat."
                          value={mod.category}
                          onChange={category =>
                            updateData({
                              vehicles: patchById(vehicles, vehicle.id, {
                                customMods: patchById(vehicle.customMods, mod.id, { category }),
                              }),
                            })
                          }
                        />
                        <input
                          type="text"
                          aria-label="Descrição da modificação"
                          placeholder="Efeito"
                          value={mod.description}
                          onChange={event =>
                            updateData({
                              vehicles: patchById(vehicles, vehicle.id, {
                                customMods: patchById(vehicle.customMods, mod.id, {
                                  description: event.target.value,
                                }),
                              }),
                            })
                          }
                          className={FIELD_CLASS}
                        />
                        <RemoveBtn
                          label="Remover modificação"
                          onClick={() =>
                            updateData({
                              vehicles: patchById(vehicles, vehicle.id, {
                                customMods: (vehicle.customMods || []).filter(
                                  item => item.id !== mod.id,
                                ),
                              }),
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 border-t border-white/10 pt-3">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#ff7c73]">
                        Armas Montadas
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateData({
                            vehicles: patchById(vehicles, vehicle.id, {
                              mountedWeapons: [
                                ...vehicle.mountedWeapons,
                                {
                                  id: crypto.randomUUID(),
                                  name: '',
                                  category: 1,
                                  description: '',
                                },
                              ],
                            }),
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#4be7ff]"
                      >
                        <Plus size={13} /> Arma montada
                      </button>
                    </div>
                    {vehicle.mountedWeapons.map(weapon => (
                      <div
                        key={weapon.id}
                        className="mb-2 grid gap-2 sm:grid-cols-[1fr_115px_1.5fr_auto] sm:items-end"
                      >
                        <input
                          type="text"
                          aria-label="Nome da arma montada"
                          placeholder="Nome"
                          value={weapon.name}
                          onChange={event =>
                            updateData({
                              vehicles: patchById(vehicles, vehicle.id, {
                                mountedWeapons: patchById(vehicle.mountedWeapons, weapon.id, {
                                  name: event.target.value,
                                }),
                              }),
                            })
                          }
                          className={FIELD_CLASS}
                        />
                        <CategorySelect
                          label="Cat."
                          value={weapon.category || 1}
                          onChange={category =>
                            updateData({
                              vehicles: patchById(vehicles, vehicle.id, {
                                mountedWeapons: patchById(vehicle.mountedWeapons, weapon.id, {
                                  category,
                                }),
                              }),
                            })
                          }
                        />
                        <input
                          type="text"
                          aria-label="Descrição da arma montada"
                          placeholder="Dano / alcance / descrição"
                          value={weapon.description}
                          onChange={event =>
                            updateData({
                              vehicles: patchById(vehicles, vehicle.id, {
                                mountedWeapons: patchById(vehicle.mountedWeapons, weapon.id, {
                                  description: event.target.value,
                                }),
                              }),
                            })
                          }
                          className={FIELD_CLASS}
                        />
                        <RemoveBtn
                          label="Remover arma montada"
                          onClick={() =>
                            updateData({
                              vehicles: patchById(vehicles, vehicle.id, {
                                mountedWeapons: vehicle.mountedWeapons.filter(
                                  item => item.id !== weapon.id,
                                ),
                              }),
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>

                  <label className={`${LABEL_CLASS} mt-3`}>
                    Notas / Peças adicionais
                    <textarea
                      rows={2}
                      value={vehicle.notes}
                      onChange={event =>
                        updateData({
                          vehicles: patchById(vehicles, vehicle.id, { notes: event.target.value }),
                        })
                      }
                      className={`${FIELD_CLASS} resize-y`}
                    />
                  </label>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  };

  return (
    <main data-supplement="phantom-signal" className="phantom-sheet min-h-screen px-3 py-4 sm:px-6 sm:py-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-5">
        {/* Top HUD Strip estilo CP2077 */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e03c3c]/35 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              aria-label="Voltar às fichas"
              className="rounded-sm border border-[#e03c3c]/45 bg-[#190a0f] p-2.5 text-[#ff7c73] transition hover:border-[#4be7ff] hover:text-[#4be7ff]"
            >
              <ArrowLeft size={18} />
            </button>
            <span className="grid size-12 place-items-center rounded-sm border border-[#4be7ff]/45 bg-[#120b10] text-[#4be7ff] shadow-[0_0_16px_rgba(75,231,255,0.18)]">
              <PhantomSignalSvgIcon className="size-6" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1
                  data-text="Phantom Signal"
                  className="phantom-glitch phantom-font-display text-3xl font-bold tracking-wide text-[#eaf0f6] sm:text-4xl"
                >
                  Phantom Signal
                </h1>
                <span className="phantom-mono rounded-sm border border-[#4be7ff]/45 bg-[#0e1a24] px-2 py-0.5 text-xs font-bold text-[#4be7ff]">
                  LVL {level}
                </span>
              </div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#ff7c73]">
                Interface Neural · Cromo & Netrunning
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="phantom-mono rounded-sm border border-[#f6b82d]/45 bg-[#1c1308] px-2.5 py-2 text-xs font-bold text-[#f6b82d]">
              €$ {data.eddies ?? 0}
            </span>
            <button
              type="button"
              onClick={onSave}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#e03c3c]/45 bg-[#190a0f] px-3 py-2 text-xs font-semibold uppercase text-[#ff8b83] hover:border-[#4be7ff] hover:text-[#4be7ff]"
            >
              <Download size={14} /> Salvar backup
            </button>
            <button
              type="button"
              onClick={onLoad}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#e03c3c]/45 bg-[#190a0f] px-3 py-2 text-xs font-semibold uppercase text-[#ff8b83] hover:border-[#4be7ff] hover:text-[#4be7ff]"
            >
              <Upload size={14} /> Carregar backup
            </button>
            {onShare && (
              <button
                type="button"
                onClick={onShare}
                className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-2 text-xs font-semibold uppercase transition ${
                  isShared
                    ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                    : 'border-[#4be7ff]/45 bg-[#0f1a24] text-[#7bf0ff] hover:bg-[#4be7ff]/20'
                }`}
              >
                {isShared ? <Radio size={14} className="animate-pulse" /> : <Share2 size={14} />}
                {isShared ? 'Link ao vivo' : 'Compartilhar'}
              </button>
            )}
          </div>
        </header>

        {/* Tabs HUD barra superior */}
        <nav
          aria-label="Seções da ficha Phantom Signal"
          className="-mx-3 flex gap-1.5 overflow-x-auto border-b border-[#e03c3c]/25 px-3 pb-2 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {TABS.map(tab => {
            const icons: Record<PhantomTab, ReactNode> = {
              Personagem: <Zap size={13} />,
              Origem: <Layers size={13} />,
              'Habilidades e Vantagens': <Sparkles size={13} />,
              Cromo: <Cpu size={13} />,
              Netrunning: <Wifi size={13} />,
              Equipamento: <Wrench size={13} />,
            };
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveTab(tab)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-sm border px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition ${
                  active
                    ? 'border-[#4be7ff] bg-[#122b38]/85 text-[#4be7ff] shadow-[0_0_16px_rgba(75,231,255,0.2)]'
                    : 'border-[#e03c3c]/30 bg-[#14080c]/90 text-[#ff8b83] hover:border-[#ff5b52] hover:text-[#ffd2ce]'
                }`}
              >
                {icons[tab]}
                {tab}
              </button>
            );
          })}
        </nav>

        <OficinaCodeBar character={character} onApply={onChange} variant="phantom" />

        {activeTab === 'Personagem' && renderPersonagemTab()}
        {activeTab === 'Origem' && renderOrigemTab()}
        {activeTab === 'Habilidades e Vantagens' && renderHabilidadesTab()}
        {activeTab === 'Cromo' && renderCromoTab()}
        {activeTab === 'Netrunning' && renderNetrunningTab()}
        {activeTab === 'Equipamento' && renderEquipamentoTab()}
      </div>
    </main>
  );
}
