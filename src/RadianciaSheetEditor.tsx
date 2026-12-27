import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  DollarSign,
  Download,
  Hammer,
  Heart,
  Plus,
  RotateCcw,
  Share2,
  Shield,
  Trash2,
  Upload,
  Zap,
} from 'lucide-react';
import {
  RADIANCIA_DAMAGE_PHYSICAL,
  RADIANCIA_DAMAGE_SPECIAL,
  RADIANCIA_FONTES,
  RADIANCIA_FRATURAS,
  RADIANCIA_PROFISSOES,
} from './constants';
import { OficinaCodeBar } from './OficinaCodeBar';
import {
  PATAMAR_REQUISITO,
  RADIANCIA_ATTRIBUTE_FIELDS,
  RADIANCIA_VETORES_META,
  computeRadianciaStats,
  getEssenciaCaps,
  getRadianciaData,
  normalizeTextKey,
} from './radianciaMath';
import type {
  CharacterSheet,
  RadianciaAttrKey,
  RadianciaCaracteristicaEssencial,
  RadianciaEssencia,
  RadianciaEssenciaEfeito,
  RadianciaFratura,
  RadianciaInventoryItem,
  RadianciaItemForjado,
  RadianciaLegality,
  RadianciaPart,
  RadianciaPatamar,
  RadianciaSheetData,
  RadianciaTracoTalento,
} from './types';

type RadianciaTab =
  | 'Personagem'
  | 'Fonte'
  | 'Essências e Vetores'
  | 'Traços e Talentos'
  | 'Fraturas'
  | 'Inventário';

const TABS: RadianciaTab[] = [
  'Personagem',
  'Fonte',
  'Essências e Vetores',
  'Traços e Talentos',
  'Fraturas',
  'Inventário',
];

const PATAMARES: RadianciaPatamar[] = ['Leve', 'Intermediário', 'Pesado', 'Poderoso', 'Extremo'];
const PARTS: RadianciaPart[] = ['Cabeça', 'Torso', 'Pernas', 'Pés', 'Mão', 'Nenhuma'];
const LEGALITIES: { value: RadianciaLegality; label: string; cls: string }[] = [
  { value: 'L', label: 'L · Livre', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/60' },
  { value: 'R', label: 'R · Restrito', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/60' },
  { value: 'I', label: 'I · Ilegal', cls: 'bg-rose-500/15 text-rose-300 border-rose-500/60' },
];

const FIELD_CLASS =
  'radiancia-field w-full rounded-sm border-2 border-[#334155] bg-[#090e1a] px-2.5 py-1.5 text-sm font-medium text-[#f1f5f9] outline-none transition focus:border-[#60a5fa] focus:ring-2 focus:ring-[#3b82f6]/30';
const PANEL_CLASS = 'radiancia-panel rounded-sm p-4 sm:p-5';
const SUBPANEL_CLASS = 'radiancia-subpanel rounded-sm p-3.5';
const LABEL_CLASS =
  'flex min-w-0 flex-col gap-1 text-[11px] font-bold uppercase tracking-wider text-[#93c5fd]';

const newId = () => Math.random().toString(36).slice(2, 10);

function SoftBadge({
  active,
  text,
  hint,
  tone = 'amber',
}: {
  active: boolean;
  text: string;
  hint: string;
  tone?: 'amber' | 'red';
}) {
  if (!active) return null;
  const cls =
    tone === 'red'
      ? 'border-[#ef4444] bg-[#3b121b] text-[#fca5a5]'
      : 'border-[#f59e0b] bg-[#2a1f09] text-amber-300';
  return (
    <span
      title={hint}
      className={`inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${cls}`}
    >
      <AlertTriangle size={11} className="shrink-0" />
      <span>{text}</span>
    </span>
  );
}

function RadianceCrestIcon({ className = 'size-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2L14.6 8.2L21 9.5L16.2 14L17.6 20.5L12 17.2L6.4 20.5L7.8 14L3 9.5L9.4 8.2L12 2Z"
        fill="currentColor"
        fillOpacity="0.2"
      />
      <path
        d="M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M19.1 4.9l-2.8 2.8M7.7 16.3l-2.8 2.8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="3.5" fill="currentColor" />
    </svg>
  );
}

function ComicSectionHeader({
  title,
  color = 'blue',
  right,
}: {
  title: string;
  color?: 'blue' | 'red' | 'gold';
  right?: ReactNode;
}) {
  const bg =
    color === 'red'
      ? 'bg-[#dc2626] text-white'
      : color === 'gold'
        ? 'bg-[#facc15] text-[#0f172a]'
        : 'bg-[#1d4ed8] text-white';
  return (
    <div className={`mb-3 flex flex-wrap items-center justify-between gap-2 rounded-sm border-2 border-[#334155] px-3 py-1.5 shadow-[2px_2px_0_#020617] ${bg}`}>
      <h2 className="font-['Oswald'] text-sm font-bold uppercase tracking-wider">{title}</h2>
      {right ? <div className="flex flex-wrap items-center gap-2 text-xs">{right}</div> : null}
    </div>
  );
}

export default function RadianciaSheetEditor({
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
  onShare: () => void;
  isShared?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<RadianciaTab>('Personagem');
  const [customDamageDraft, setCustomDamageDraft] = useState<Record<string, string>>({});
  const [selectedPhysType, setSelectedPhysType] = useState<Record<string, string>>({});
  const [selectedSpecType, setSelectedSpecType] = useState<Record<string, string>>({});
  const [pvDelta, setPvDelta] = useState(1);
  const [peDelta, setPeDelta] = useState(1);

  const calc = computeRadianciaStats(character);
  const data = calc.data;

  const updateRadiancia = (patch: Partial<RadianciaSheetData>, topUpdates?: Partial<CharacterSheet>) => {
    const nextRadiancia: RadianciaSheetData = {
      ...data,
      ...patch,
    };
    const nextChar: CharacterSheet = {
      ...character,
      ...(topUpdates || {}),
      supplementData: {
        ...(character.supplementData || {}),
        radiancia: nextRadiancia,
      },
    };
    const nextCalc = computeRadianciaStats(nextChar);
    onChange({
      ...(topUpdates || {}),
      origin: nextRadiancia.fonte,
      stats: {
        ...character.stats,
        pv: {
          current: topUpdates?.stats?.pv?.current ?? character.stats.pv.current,
          max: nextCalc.pvMax,
        },
        pm: {
          current: topUpdates?.stats?.pm?.current ?? character.stats.pm.current,
          max: nextCalc.peMax,
        },
      },
      supplementData: {
        ...(character.supplementData || {}),
        radiancia: {
          ...nextRadiancia,
          pvFratura: nextRadiancia.pvFratura,
          peFratura: nextRadiancia.peFratura,
        },
      },
    });
  };

  const handleFonteChange = (fonteName: string) => {
    const preset = RADIANCIA_FONTES.find(f => f.name === fonteName) || RADIANCIA_FONTES[0];
    updateRadiancia({
      fonte: preset.name,
      fonteHabilidadeNome: preset.abilityName,
      jaMorriUsada: preset.name === 'Ressurgido' ? data.jaMorriUsada : false,
    });
  };

  const handleProfissaoChange = (profName: string) => {
    const preset = RADIANCIA_PROFISSOES.find(p => p.name === profName);
    updateRadiancia({
      profissao: profName,
      renda: preset ? preset.renda : data.renda,
    });
  };

  const setPvCurrent = (val: number) => {
    const next = Math.max(0, Math.round(val));
    onChange({
      stats: {
        ...character.stats,
        pv: { current: next, max: calc.pvMax },
      },
    });
  };

  const setPeCurrent = (val: number) => {
    const next = Math.max(0, Math.round(val));
    onChange({
      stats: {
        ...character.stats,
        pm: { current: next, max: calc.peMax },
      },
    });
  };

  const handleFimDeCena = () => {
    const recover = Math.floor(calc.peMax / 2);
    const nextPe = Math.min(calc.peMax, calc.peCurrent + recover);
    setPeCurrent(nextPe);
  };

  const handleRespiro = () => {
    const recover = Math.ceil(calc.pvMax / 4);
    const nextPv = Math.min(calc.pvMax, calc.pvCurrent + recover);
    updateRadiancia(
      { respirosUsados: calc.respirosUsados + 1 },
      {
        stats: {
          ...character.stats,
          pv: { current: nextPv, max: calc.pvMax },
        },
      }
    );
  };

  const handleFimDoInterludio = () => {
    updateRadiancia(
      { respirosUsados: 0 },
      {
        stats: {
          pv: { current: calc.pvMax, max: calc.pvMax },
          pm: { current: calc.peMax, max: calc.peMax },
        },
        soulTestsState: {},
        soulTestsUsed: 0,
      }
    );
  };

  const toggleSoulMark = (idx: number) => {
    const cur = character.soulTestsState || {};
    const next = { ...cur };
    if (next[idx]) delete next[idx];
    else next[idx] = true;
    const usedCount = Object.values(next).filter(Boolean).length;
    onChange({
      soulTestsState: next,
      soulTestsUsed: usedCount,
    });
  };

  const updateDistributedAttr = (key: RadianciaAttrKey, value: number) => {
    onChange({
      attributes: {
        ...character.attributes,
        [key]: value,
      },
    });
  };

  const updateSkillPT = (skillName: string, value: number) => {
    onChange({
      skillTraining: {
        ...(character.skillTraining || {}),
        [skillName]: value,
      },
    });
  };

  const updateSkillManualBonus = (skillName: string, value: number) => {
    updateRadiancia({
      skillBonus: {
        ...(data.skillBonus || {}),
        [skillName]: value,
      },
    });
  };

  const updateEssencia = (id: string, patch: Partial<RadianciaEssencia>) => {
    updateRadiancia({
      essencias: data.essencias.map(e => (e.id === id ? { ...e, ...patch } : e)),
    });
  };

  const removeEssencia = (id: string) => {
    updateRadiancia({
      essencias: data.essencias.filter(e => e.id !== id),
    });
  };

  const addEssencia = () => {
    const item: RadianciaEssencia = {
      id: newId(),
      nome: `Essência ${data.essencias.length + 1}`,
      tipos: [],
      valor: 1,
      recebidos: 1,
      efeitos: [],
      caracteristicas: [],
    };
    updateRadiancia({ essencias: [...data.essencias, item] });
  };

  const addDamageType = (essId: string, tipo: string) => {
    const clean = tipo.trim();
    if (!clean) return;
    const ess = data.essencias.find(e => e.id === essId);
    if (!ess) return;
    updateEssencia(essId, { tipos: [...ess.tipos, clean] });
  };

  const isBroken = calc.pvCurrent <= 0;
  const pvPercent = calc.pvMax > 0 ? Math.min(100, Math.max(0, (calc.pvCurrent / calc.pvMax) * 100)) : 0;
  const pePercent = calc.peMax > 0 ? Math.min(100, Math.max(0, (calc.peCurrent / calc.peMax) * 100)) : 0;

  return (
    <div data-supplement="radiancia" className="radiancia-sheet min-h-screen pb-14 text-[#f1f5f9]">
      <div className="mx-auto flex max-w-[1160px] flex-col gap-5 px-3 py-5 sm:px-6">
        {/* Top Comic Header */}
        <header className="radiancia-panel relative overflow-hidden rounded-sm p-4 sm:p-5">
          <div className="pointer-events-none absolute top-0 left-0 h-2 w-full bg-gradient-to-r from-[#1d4ed8] via-[#facc15] to-[#dc2626]" />
          <div className="flex flex-col gap-4 pt-1 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 rounded-sm border-2 border-[#334155] bg-[#090e1a] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#f1f5f9] shadow-[2px_2px_0_#020617] transition hover:bg-[#13203d]"
              >
                <ArrowLeft size={14} /> Menu
              </button>
              <span className="inline-flex items-center gap-1.5 rounded-sm border-2 border-[#334155] bg-[#1d4ed8] px-2.5 py-1 font-['Oswald'] text-xs font-bold uppercase tracking-widest text-white shadow-[2px_2px_0_#020617]">
                <RadianceCrestIcon className="size-4 text-[#facc15]" />
                Suplemento Radiância
              </span>
              {isShared && (
                <span className="rounded-sm border-2 border-[#334155] bg-emerald-500 px-2 py-0.5 text-[10px] font-bold uppercase text-[#f1f5f9]">
                  Ao Vivo
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onSave}
                className="inline-flex items-center gap-1.5 rounded-sm border-2 border-[#334155] bg-[#facc15] px-3 py-1.5 text-xs font-bold uppercase text-[#0f172a] shadow-[2px_2px_0_#020617] hover:bg-[#fde047]"
              >
                <Download size={14} /> Salvar JSON
              </button>
              <button
                type="button"
                onClick={onLoad}
                className="inline-flex items-center gap-1.5 rounded-sm border-2 border-[#334155] bg-[#090e1a] px-3 py-1.5 text-xs font-bold uppercase text-[#f1f5f9] shadow-[2px_2px_0_#020617] hover:bg-[#13203d]"
              >
                <Upload size={14} /> Importar
              </button>
              <button
                type="button"
                onClick={onShare}
                className="inline-flex items-center gap-1.5 rounded-sm border-2 border-[#334155] bg-[#dc2626] px-3 py-1.5 text-xs font-bold uppercase text-white shadow-[2px_2px_0_#020617] hover:bg-[#ef4444]"
              >
                <Share2 size={14} /> Compartilhar
              </button>
            </div>
          </div>

          {/* Character Title Row + Level + Faixa + Identity */}
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-12">
            <label className={`${LABEL_CLASS} md:col-span-4`}>
              <span>Nome do Herói / Personagem</span>
              <input
                type="text"
                value={character.name}
                onChange={e => onChange({ name: e.target.value })}
                placeholder="Nome de combate"
                className="radiancia-field w-full rounded-sm border-2 border-[#334155] bg-[#090e1a] px-3 py-2 font-['Oswald'] text-xl font-bold uppercase tracking-wide text-[#f1f5f9] outline-none focus:border-[#60a5fa]"
              />
            </label>
            <label className={`${LABEL_CLASS} md:col-span-2`}>
              <span>Identidade</span>
              <input
                type="text"
                value={data.identidade}
                onChange={e => updateRadiancia({ identidade: e.target.value })}
                placeholder="Secreta, Pública..."
                className={FIELD_CLASS}
              />
            </label>
            <label className={`${LABEL_CLASS} md:col-span-2`}>
              <span>Reputação</span>
              <input
                type="text"
                value={data.reputacao}
                onChange={e => updateRadiancia({ reputacao: e.target.value })}
                placeholder="Ex.: +2 · Respeitado"
                className={FIELD_CLASS}
              />
            </label>
            <div className="md:col-span-4 min-w-0">
              <div className="flex items-end gap-2">
                <label className={`${LABEL_CLASS} w-24 shrink-0`}>
                  <span className="flex items-center gap-1">
                    Nível
                    <SoftBadge
                      active={character.level < 1 || character.level > 60}
                      text="1–60"
                      hint="O suplemento Radiância usa níveis de 1 a 60."
                    />
                  </span>
                  <input
                    type="number"
                    value={character.level}
                    onChange={e => onChange({ level: Number(e.target.value) })}
                    className="radiancia-field w-full rounded-sm border-2 border-[#334155] bg-[#262009] px-2.5 py-1.5 text-center font-['Oswald'] text-xl font-bold text-[#f1f5f9] outline-none"
                  />
                </label>
                <div className="flex min-w-0 flex-1 flex-col justify-center rounded-sm border-2 border-[#334155] bg-[#1d4ed8] px-3 py-1.5 text-white shadow-[2px_2px_0_#020617]">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-[#fde047]">Faixa</span>
                  <span className="truncate font-['Oswald'] text-lg font-bold uppercase leading-tight">{calc.tier}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Vital Bars + Action Buttons + Marcas de Alma */}
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* PV + PE Bars */}
            <div className="flex flex-col gap-3 lg:col-span-7">
              {/* PV Bar (branco frio / alerta vermelho quando 0) */}
              <div className={`rounded-sm border-2 border-[#334155] p-2.5 shadow-[2px_2px_0_#020617] ${isBroken ? 'bg-[#3b121b]' : 'bg-[#131d33]'}`}>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Heart size={15} className={isBroken ? 'text-[#f87171]' : 'text-[#93c5fd]'} />
                    <span className="font-['Oswald'] text-sm font-bold uppercase tracking-wide">Pontos de Vida (PV)</span>
                    {isBroken && (
                      <span className="rounded-sm border-2 border-[#334155] bg-[#dc2626] px-2 py-0.5 font-['Oswald'] text-xs font-bold uppercase tracking-wider text-white">
                        Quebrado
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setPvCurrent(calc.pvCurrent - pvDelta)}
                      className="rounded-sm border border-[#334155] bg-[#090e1a] px-2 py-0.5 hover:bg-[#3b121b]"
                    >
                      −{pvDelta}
                    </button>
                    <input
                      type="number"
                      aria-label="Quantidade de PV"
                      value={pvDelta}
                      onChange={e => setPvDelta(Math.max(1, Number(e.target.value) || 1))}
                      className="w-12 rounded-sm border border-[#334155] bg-[#090e1a] px-1 py-0.5 text-center text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setPvCurrent(calc.pvCurrent + pvDelta)}
                      className="rounded-sm border border-[#334155] bg-[#090e1a] px-2 py-0.5 hover:bg-[#113825]"
                    >
                      +{pvDelta}
                    </button>
                    <input
                      type="number"
                      aria-label="PV atual"
                      value={calc.pvCurrent}
                      onChange={e => setPvCurrent(Number(e.target.value) || 0)}
                      className="ml-1 w-16 rounded-sm border-2 border-[#334155] bg-[#090e1a] px-1.5 py-0.5 text-center font-['Oswald'] text-sm font-bold"
                    />
                    <span className="font-['Oswald'] text-sm">/ {calc.pvMax}</span>
                  </div>
                </div>
                <div className="h-4 w-full overflow-hidden rounded-sm border-2 border-[#334155] bg-[#1e293b]">
                  <div
                    style={{ width: `${pvPercent}%` }}
                    className={`h-full transition-all ${
                      isBroken ? 'bg-[#dc2626]' : 'bg-gradient-to-r from-[#f8fafc] to-[#cbd5e1]'
                    }`}
                  />
                </div>
              </div>

              {/* PE Bar (dourado-radiante) */}
              <div className="rounded-sm border-2 border-[#334155] bg-[#19160a] p-2.5 shadow-[2px_2px_0_#020617]">
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Zap size={15} className="text-[#facc15]" />
                    <span className="font-['Oswald'] text-sm font-bold uppercase tracking-wide">Pontos de Energia (PE)</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setPeCurrent(calc.peCurrent - peDelta)}
                      className="rounded-sm border border-[#334155] bg-[#090e1a] px-2 py-0.5 hover:bg-[#3b121b]"
                    >
                      −{peDelta}
                    </button>
                    <input
                      type="number"
                      aria-label="Quantidade de PE"
                      value={peDelta}
                      onChange={e => setPeDelta(Math.max(1, Number(e.target.value) || 1))}
                      className="w-12 rounded-sm border border-[#334155] bg-[#090e1a] px-1 py-0.5 text-center text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setPeCurrent(calc.peCurrent + peDelta)}
                      className="rounded-sm border border-[#334155] bg-[#090e1a] px-2 py-0.5 hover:bg-[#113825]"
                    >
                      +{peDelta}
                    </button>
                    <input
                      type="number"
                      aria-label="PE atual"
                      value={calc.peCurrent}
                      onChange={e => setPeCurrent(Number(e.target.value) || 0)}
                      className="ml-1 w-16 rounded-sm border-2 border-[#334155] bg-[#090e1a] px-1.5 py-0.5 text-center font-['Oswald'] text-sm font-bold"
                    />
                    <span className="font-['Oswald'] text-sm">/ {calc.peMax}</span>
                  </div>
                </div>
                <div className="h-4 w-full overflow-hidden rounded-sm border-2 border-[#334155] bg-[#1c1808]">
                  <div
                    style={{ width: `${pePercent}%` }}
                    className="h-full bg-gradient-to-r from-[#facc15] via-[#eab308] to-[#f59e0b] transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Scene/Breath/Interlude Actions + Marcas de Alma */}
            <div className="flex flex-col justify-between gap-3 lg:col-span-5">
              <div className="rounded-sm border-2 border-[#334155] bg-[#090e1a] p-3 shadow-[2px_2px_0_#020617]">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-['Oswald'] text-xs font-bold uppercase tracking-wider text-[#93c5fd]">
                    Ações de Cena & Crise
                  </span>
                  <span
                    className={`rounded-sm border px-2 py-0.5 text-[11px] font-bold ${
                      calc.respirosUsados > calc.maxRespiros
                        ? 'border-[#ef4444] bg-[#3b121b] text-[#fca5a5]'
                        : 'border-[#334155] bg-[#13203d] text-[#93c5fd]'
                    }`}
                  >
                    Respiros nesta Crise: {calc.respirosUsados} / {calc.maxRespiros}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={handleFimDeCena}
                    title={`Recupera ⌊${calc.peMax} ÷ 2⌋ = ${Math.floor(calc.peMax / 2)} PE`}
                    className="rounded-sm border-2 border-[#ca8a04]/60 bg-[#2e2408] px-2.5 py-2 text-xs font-bold uppercase text-[#fde047] shadow-[2px_2px_0_#020617] hover:bg-[#3f320c]"
                  >
                    Fim de cena (+{Math.floor(calc.peMax / 2)} PE)
                  </button>
                  <button
                    type="button"
                    onClick={handleRespiro}
                    title={`Recupera ⌈${calc.pvMax} ÷ 4⌉ = ${Math.ceil(calc.pvMax / 4)} PV`}
                    className="rounded-sm border-2 border-[#334155] bg-[#172554] px-2.5 py-2 text-xs font-bold uppercase text-[#93c5fd] shadow-[2px_2px_0_#020617] hover:bg-[#1e3a8a]"
                  >
                    Respiro (+{Math.ceil(calc.pvMax / 4)} PV)
                  </button>
                  <button
                    type="button"
                    onClick={handleFimDoInterludio}
                    title="Restaura PV e PE ao máximo, Marcas de Alma e zera Respiros"
                    className="inline-flex items-center justify-center gap-1 rounded-sm border-2 border-[#334155] bg-[#1d4ed8] px-2.5 py-2 text-xs font-bold uppercase text-white shadow-[2px_2px_0_#020617] hover:bg-[#2563eb]"
                  >
                    <RotateCcw size={12} /> Fim do interlúdio
                  </button>
                </div>
              </div>

              {/* Marcas de Alma + Ícone substituto da estrela */}
              <div className="rounded-sm border-2 border-[#334155] bg-[#090e1a] p-3 shadow-[2px_2px_0_#020617]">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-['Oswald'] text-xs font-bold uppercase tracking-wider text-[#93c5fd]">
                      Marcas de Alma ({Math.max(0, calc.soulMarksMax - calc.soulMarksUsed)}/{calc.soulMarksMax})
                    </span>
                    <button
                      type="button"
                      onClick={() => onChange({ soulTestStarActive: !character.soulTestStarActive })}
                      title="Emblema de Radiância (substitui a estrela de proeza)"
                      className={`inline-flex items-center gap-1 rounded-sm border-2 border-[#334155] px-2 py-0.5 text-[10px] font-bold uppercase transition ${
                        character.soulTestStarActive
                          ? 'bg-[#facc15] text-[#0f172a] shadow-[1px_1px_0_#020617]'
                          : 'bg-[#131d33] text-[#94a3b8] hover:bg-[#262009]'
                      }`}
                    >
                      <RadianceCrestIcon className="size-3.5" />
                      <span>Radiância</span>
                    </button>
                  </div>
                  <label className="flex items-center gap-1 text-[10px] font-bold uppercase text-[#94a3b8]">
                    <span>Bônus</span>
                    <input
                      type="number"
                      value={Number(data.marcasAlmaBonus || 0)}
                      onChange={e => updateRadiancia({ marcasAlmaBonus: Number(e.target.value) || 0 })}
                      className="w-12 rounded-sm border border-[#334155] bg-[#090e1a] px-1 py-0.5 text-center text-xs font-bold text-[#f1f5f9]"
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: calc.soulMarksMax }, (_, idx) => {
                    const isLost = Boolean(character.soulTestsState?.[idx]);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => toggleSoulMark(idx)}
                        title={isLost ? 'Marca perdida — clique para restaurar' : 'Marca disponível — clique para gastar'}
                        className={`flex size-8 items-center justify-center rounded-sm border-2 border-[#334155] shadow-[1px_1px_0_#020617] transition ${
                          isLost
                            ? 'bg-[#dc2626] text-white'
                            : 'bg-[#1d4ed8] text-[#facc15] hover:bg-[#2563eb]'
                        }`}
                      >
                        <RadianceCrestIcon className="size-4" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Tabs Navigation */}
        <nav aria-label="Abas da ficha Radiância" className="flex flex-wrap gap-2">
          {TABS.map(tab => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-sm border-2 border-[#334155] px-4 py-2 font-['Oswald'] text-sm font-bold uppercase tracking-wider shadow-[2px_2px_0_#020617] transition ${
                activeTab === tab
                  ? 'bg-[#1d4ed8] text-white'
                  : 'bg-[#090e1a] text-[#f1f5f9] hover:bg-[#2e2408]'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>

        {/* Tab 1: Personagem */}
        {activeTab === 'Personagem' && (
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Atributos (3 colunas: Distribuídos, Fonte, Total) */}
              <section className={`${PANEL_CLASS} lg:col-span-6`}>
                <ComicSectionHeader
                  title="Atributos"
                  color="blue"
                  right={
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-sm border border-[#334155] px-2 py-0.5 font-bold ${
                          calc.attrDistributedSum > calc.attrAvailable
                            ? 'bg-[#3b121b] text-[#fca5a5]'
                            : 'bg-[#facc15] text-[#0f172a]'
                        }`}
                      >
                        Pontos: {calc.attrDistributedSum} / {calc.attrAvailable}
                      </span>
                      <SoftBadge
                        active={calc.attrDistributedSum > calc.attrAvailable}
                        text="Acima"
                        hint={`Distribuídos (${calc.attrDistributedSum}) excede disponíveis (${calc.attrAvailable}).`}
                      />
                    </div>
                  }
                />
                <p className="mb-3 text-xs font-semibold text-[#94a3b8]">
                  Referência: máximo de <b>{calc.attrMaxPerAttr}</b> (4 + ⌊nível ÷ 6⌋) pontos distribuídos num atributo. Totais negativos são permitidos.
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr className="border-b-2 border-[#334155] text-[11px] font-bold uppercase text-[#93c5fd]">
                        <th className="py-1.5 text-left">Atributo</th>
                        <th className="py-1.5 text-center">Distribuídos</th>
                        <th className="py-1.5 text-center">Fonte</th>
                        <th className="py-1.5 text-center">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {RADIANCIA_ATTRIBUTE_FIELDS.map(attr => {
                        const distVal = calc.distributedAttrs[attr.key];
                        const srcVal = calc.fonteAttrs[attr.key];
                        const totVal = calc.totalAttrs[attr.key];
                        const overCap = distVal > calc.attrMaxPerAttr;
                        return (
                          <tr key={attr.key} className="border-b border-[#283650] last:border-b-0">
                            <td className="py-2 pr-2 font-bold">
                              <div className="flex items-center gap-1.5">
                                <span className="inline-flex size-6 items-center justify-center rounded-sm border border-[#334155] bg-[#13203d] font-['Oswald'] text-xs text-[#60a5fa]">
                                  {attr.short}
                                </span>
                                <span>{attr.label}</span>
                                <SoftBadge
                                  active={overCap}
                                  text={`>${calc.attrMaxPerAttr}`}
                                  hint={`Máximo de referência por atributo: ${calc.attrMaxPerAttr}`}
                                />
                              </div>
                            </td>
                            <td className="py-1.5 text-center">
                              <input
                                type="number"
                                aria-label={`Atributo ${attr.label} distribuídos`}
                                value={distVal}
                                onChange={e => updateDistributedAttr(attr.key, Number(e.target.value) || 0)}
                                className={`w-16 rounded-sm border-2 px-1.5 py-1 text-center font-['Oswald'] text-base font-bold ${
                                  overCap ? 'border-[#ef4444] bg-[#2a1117]' : 'border-[#334155] bg-[#090e1a]'
                                }`}
                              />
                            </td>
                            <td className="py-1.5 text-center font-['Oswald'] font-bold text-[#94a3b8]">
                              {srcVal >= 0 ? `+${srcVal}` : srcVal}
                            </td>
                            <td className="py-1.5 text-center">
                              <span
                                className={`inline-block min-w-[2.5rem] rounded-sm border-2 border-[#334155] px-2 py-0.5 font-['Oswald'] text-base font-bold ${
                                  totVal < 0 ? 'bg-[#3b121b] text-[#fca5a5]' : 'bg-[#2e2408] text-[#f1f5f9]'
                                }`}
                              >
                                {totVal}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Status Derivados + Treino / Esforço / Fratura */}
              <section className={`${PANEL_CLASS} lg:col-span-6`}>
                <ComicSectionHeader title="Status & Combate" color="red" />
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-sm border-2 border-[#334155] bg-[#13203d] p-2.5 shadow-[2px_2px_0_#020617]">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase text-[#93c5fd]">
                      <span>Defesa</span>
                      <Shield size={13} />
                    </div>
                    <div className="font-['Oswald'] text-3xl font-bold text-[#f1f5f9]">{calc.defense}</div>
                    <div className="mt-1 flex items-center justify-between gap-1 text-[10px] text-[#94a3b8]">
                      <span>Itens: +{calc.defesaItens}</span>
                      <input
                        type="number"
                        title="Bônus manual de Defesa"
                        aria-label="Bônus manual de Defesa"
                        value={Number(data.defesaBonus || 0)}
                        onChange={e => updateRadiancia({ defesaBonus: Number(e.target.value) || 0 })}
                        className="w-12 rounded border border-[#334155] bg-[#090e1a] px-1 text-center font-bold text-[#f1f5f9]"
                      />
                    </div>
                  </div>

                  <div className="rounded-sm border-2 border-[#334155] bg-[#090e1a] p-2.5 shadow-[2px_2px_0_#020617]">
                    <div className="text-[10px] font-bold uppercase text-[#93c5fd]">Movimentação</div>
                    <div className="font-['Oswald'] text-3xl font-bold text-[#f1f5f9]">
                      {calc.movement} <span className="text-sm font-semibold">cél.</span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[10px] text-[#94a3b8]">
                      <span>Bônus</span>
                      <input
                        type="number"
                        aria-label="Bônus manual de Movimentação"
                        value={Number(data.movBonus || 0)}
                        onChange={e => updateRadiancia({ movBonus: Number(e.target.value) || 0 })}
                        className="w-12 rounded border border-[#334155] bg-[#090e1a] px-1 text-center font-bold text-[#f1f5f9]"
                      />
                    </div>
                  </div>

                  <div className="rounded-sm border-2 border-[#334155] bg-[#090e1a] p-2.5 shadow-[2px_2px_0_#020617]">
                    <div className="text-[10px] font-bold uppercase text-[#93c5fd]">Iniciativa</div>
                    <div className="font-['Oswald'] text-3xl font-bold text-[#f1f5f9]">
                      {calc.initiative >= 0 ? `+${calc.initiative}` : calc.initiative}
                    </div>
                    <div className="mt-1 text-[10px] text-[#94a3b8]">= perícia Iniciativa</div>
                  </div>

                  <div className="rounded-sm border-2 border-[#334155] bg-[#19160a] p-2.5 shadow-[2px_2px_0_#020617]">
                    <div className="text-[10px] font-bold uppercase text-[#fde047]">Limite de Graus</div>
                    <div className="font-['Oswald'] text-2xl font-bold text-[#f1f5f9]">{calc.limiteGraus}</div>
                    <div className="mt-1 flex items-center justify-between text-[10px] text-[#94a3b8]">
                      <span>Bônus</span>
                      <input
                        type="number"
                        aria-label="Bônus manual de Limite de Graus"
                        value={Number(data.limiteGrausBonus || 0)}
                        onChange={e => updateRadiancia({ limiteGrausBonus: Number(e.target.value) || 0 })}
                        className="w-12 rounded border border-[#334155] bg-[#090e1a] px-1 text-center font-bold text-[#f1f5f9]"
                      />
                    </div>
                  </div>

                  <div className="rounded-sm border-2 border-[#334155] bg-[#19160a] p-2.5 shadow-[2px_2px_0_#020617]">
                    <div className="text-[10px] font-bold uppercase text-[#fde047]">Limite de Calibração</div>
                    <div className="font-['Oswald'] text-2xl font-bold text-[#f1f5f9]">{calc.limiteCalibracao}</div>
                    <div className="mt-1 text-[10px] text-[#94a3b8]">
                      {calc.limiteCalibracao > calc.limiteGraus ? '+1 Fonte/Calibrador' : 'Igual ao Limite'}
                    </div>
                  </div>

                  <div className="rounded-sm border-2 border-[#334155] bg-[#090e1a] p-2.5 shadow-[2px_2px_0_#020617]">
                    <div className="text-[10px] font-bold uppercase text-[#93c5fd]">Bônus PV / PE</div>
                    <div className="mt-1 grid grid-cols-2 gap-1 text-[10px] font-bold">
                      <label className="flex flex-col">
                        <span>PV</span>
                        <input
                          type="number"
                          aria-label="Bônus manual de PV"
                          value={Number(data.pvBonus || 0)}
                          onChange={e => updateRadiancia({ pvBonus: Number(e.target.value) || 0 })}
                          className="rounded border border-[#334155] px-1 py-0.5 text-center"
                        />
                      </label>
                      <label className="flex flex-col">
                        <span>PE</span>
                        <input
                          type="number"
                          aria-label="Bônus manual de PE"
                          value={Number(data.peBonus || 0)}
                          onChange={e => updateRadiancia({ peBonus: Number(e.target.value) || 0 })}
                          className="rounded border border-[#334155] px-1 py-0.5 text-center"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Treino, Esforço (+ only) & Fratura fields */}
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <label className={LABEL_CLASS}>
                    <span>PV de treino</span>
                    <input
                      type="number"
                      value={data.pvTreino}
                      onChange={e => updateRadiancia({ pvTreino: Number(e.target.value) || 0 })}
                      className={FIELD_CLASS}
                    />
                  </label>
                  <label className={LABEL_CLASS}>
                    <span>PE de treino</span>
                    <input
                      type="number"
                      value={data.peTreino}
                      onChange={e => updateRadiancia({ peTreino: Number(e.target.value) || 0 })}
                      className={FIELD_CLASS}
                    />
                  </label>
                  <div className={LABEL_CLASS} title="Só Treinar Vitalidade e Treinar Energia cobrem essa perda">
                    <span>PV perdidos por Esforço</span>
                    <div className="flex items-center gap-1.5">
                      <span className="flex-1 rounded-sm border-2 border-[#334155] bg-[#2a1117] px-2.5 py-1.5 text-center font-['Oswald'] text-sm font-bold text-[#fca5a5]">
                        −{data.pvEsforco}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateRadiancia({ pvEsforco: Number(data.pvEsforco || 0) + 1 })}
                        title="Só Treinar Vitalidade e Treinar Energia cobrem essa perda"
                        className="rounded-sm border-2 border-[#334155] bg-[#dc2626] px-2.5 py-1.5 font-bold text-white shadow-[1px_1px_0_#020617] hover:bg-[#ef4444]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className={LABEL_CLASS} title="Só Treinar Vitalidade e Treinar Energia cobrem essa perda">
                    <span>PE perdidos por Esforço</span>
                    <div className="flex items-center gap-1.5">
                      <span className="flex-1 rounded-sm border-2 border-[#334155] bg-[#2a1117] px-2.5 py-1.5 text-center font-['Oswald'] text-sm font-bold text-[#fca5a5]">
                        −{data.peEsforco}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateRadiancia({ peEsforco: Number(data.peEsforco || 0) + 1 })}
                        title="Só Treinar Vitalidade e Treinar Energia cobrem essa perda"
                        className="rounded-sm border-2 border-[#334155] bg-[#dc2626] px-2.5 py-1.5 font-bold text-white shadow-[1px_1px_0_#020617] hover:bg-[#ef4444]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
                <p className="mt-1.5 text-[11px] font-medium text-[#94a3b8]">
                  Esforço: só Treinar Vitalidade e Treinar Energia cobrem essa perda. Perdas por Fratura: PV −{calc.effectivePvFratura} / PE −{calc.effectivePeFratura}.
                </p>
              </section>
            </div>

            {/* Perícias (39 skills) */}
            <section className={PANEL_CLASS}>
              <ComicSectionHeader
                title="Perícias"
                color="blue"
                right={
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-sm border border-[#334155] px-2 py-0.5 font-bold ${
                        calc.ptDistributed > calc.ptAvailable
                          ? 'bg-[#3b121b] text-[#fca5a5]'
                          : 'bg-[#facc15] text-[#0f172a]'
                      }`}
                    >
                      PT: {calc.ptDistributed} / {calc.ptAvailable}
                    </span>
                    <SoftBadge
                      active={calc.ptDistributed > calc.ptAvailable}
                      text="Excedido"
                      hint={`PT distribuídos (${calc.ptDistributed}) excede disponíveis (${calc.ptAvailable}).`}
                    />
                    <label className="inline-flex items-center gap-1 rounded-sm border border-[#334155] bg-[#090e1a] px-2 py-0.5 text-[11px] font-bold text-[#f1f5f9]">
                      <span>PT extras:</span>
                      <input
                        type="number"
                        value={Number(data.ptExtras || 0)}
                        onChange={e => updateRadiancia({ ptExtras: Number(e.target.value) || 0 })}
                        className="w-12 bg-transparent text-center font-bold outline-none"
                      />
                    </label>
                  </div>
                }
              />
              <p className="mb-3 text-xs font-semibold text-[#94a3b8]">
                Referência na coluna PT: máximo de <b>{calc.ptMaxPerSkill}</b> (3 + ⌊2 × nível ÷ 5⌋) PT numa perícia. Bônus da Profissão (<b>{data.profissao}</b>) soma +1 fora do limite.
              </p>
              <div className="grid grid-cols-1 gap-x-6 gap-y-1 md:grid-cols-2">
                {calc.skills.map(sk => {
                  const ptOver = sk.pt > calc.ptMaxPerSkill;
                  return (
                    <div
                      key={sk.name}
                      className="grid grid-cols-[1fr_46px_54px_54px_54px_54px] items-center gap-1 border-b border-[#24324a] py-1.5 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-1.5 font-bold">
                        <span className="truncate">{sk.name}</span>
                        <SoftBadge
                          active={ptOver}
                          text={`>${calc.ptMaxPerSkill}`}
                          hint={`Máximo de referência: ${calc.ptMaxPerSkill} PT`}
                        />
                      </div>
                      <span className="text-center font-['Space_Mono'] text-[#94a3b8]" title="Base">
                        {sk.base}
                      </span>
                      <input
                        type="number"
                        aria-label={`PT ${sk.name}`}
                        title="PT (máx. ref.)"
                        value={sk.pt}
                        onChange={e => updateSkillPT(sk.name, Number(e.target.value) || 0)}
                        className={`rounded-sm border px-1 py-0.5 text-center font-bold ${
                          ptOver ? 'border-[#ef4444] bg-[#2a1117]' : 'border-[#334155] bg-[#090e1a]'
                        }`}
                      />
                      <span
                        title="Profissão (+1)"
                        className={`rounded-sm px-1 py-0.5 text-center font-bold ${
                          sk.profBonus ? 'bg-[#172554] text-[#60a5fa]' : 'text-[#94a3b8]'
                        }`}
                      >
                        {sk.profBonus ? '+1' : '0'}
                      </span>
                      <input
                        type="number"
                        aria-label={`Bônus manual ${sk.name}`}
                        title="Bônus manual"
                        value={sk.manualBonus}
                        onChange={e => updateSkillManualBonus(sk.name, Number(e.target.value) || 0)}
                        className="rounded-sm border border-[#475569] bg-[#090e1a] px-1 py-0.5 text-center font-bold"
                      />
                      <span className="rounded-sm border border-[#334155] bg-[#2e2408] py-0.5 text-center font-['Oswald'] text-sm font-bold text-[#f1f5f9]">
                        {sk.total}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 grid grid-cols-1 gap-x-6 text-[10px] font-bold uppercase text-[#94a3b8] md:grid-cols-2">
                <div className="grid grid-cols-[1fr_46px_54px_54px_54px_54px] gap-1">
                  <span>Perícia</span>
                  <span className="text-center">Base</span>
                  <span className="text-center">PT</span>
                  <span className="text-center">Prof.</span>
                  <span className="text-center">Manual</span>
                  <span className="text-center">Total</span>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Tab 2: Fonte & Profissão */}
        {activeTab === 'Fonte' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <section className={`${PANEL_CLASS} lg:col-span-7`}>
              <ComicSectionHeader title="Fonte de Poderes" color="blue" />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className={LABEL_CLASS}>
                  <span>Fonte</span>
                  <select
                    value={data.fonte}
                    onChange={e => handleFonteChange(e.target.value)}
                    className={FIELD_CLASS}
                  >
                    {RADIANCIA_FONTES.map(f => (
                      <option key={f.name} value={f.name}>
                        {f.name} ({f.pvBase} / {f.peBase} / {f.skBase})
                      </option>
                    ))}
                  </select>
                </label>

                {data.fonte === 'Inato' && (
                  <label className={LABEL_CLASS}>
                    <span>+1 Atributo à escolha (Inato)</span>
                    <select
                      value={data.inatoChoiceAttr}
                      onChange={e => updateRadiancia({ inatoChoiceAttr: e.target.value as RadianciaAttrKey })}
                      className={FIELD_CLASS}
                    >
                      {RADIANCIA_ATTRIBUTE_FIELDS.map(a => (
                        <option key={a.key} value={a.key}>
                          +1 {a.label}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 rounded-sm border-2 border-[#334155] bg-[#13203d] p-3 text-center">
                <div>
                  <span className="block text-[10px] font-bold uppercase text-[#93c5fd]">Base PV</span>
                  <span className="font-['Oswald'] text-2xl font-bold">{calc.fonteObj.pvBase}</span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase text-[#93c5fd]">Base PE</span>
                  <span className="font-['Oswald'] text-2xl font-bold">{calc.fonteObj.peBase}</span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase text-[#93c5fd]">Base Perícia</span>
                  <span className="font-['Oswald'] text-2xl font-bold">{calc.fonteObj.skBase}</span>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-3">
                <label className={LABEL_CLASS}>
                  <span>Habilidade de Fonte</span>
                  <input
                    type="text"
                    value={data.fonteHabilidadeNome}
                    onChange={e => updateRadiancia({ fonteHabilidadeNome: e.target.value })}
                    className={FIELD_CLASS}
                  />
                </label>
                <label className={LABEL_CLASS}>
                  <span>Descrição da Habilidade de Fonte</span>
                  <textarea
                    rows={4}
                    value={data.fonteHabilidadeDesc}
                    onChange={e => updateRadiancia({ fonteHabilidadeDesc: e.target.value })}
                    placeholder="Anote as regras e efeitos da sua habilidade de Fonte..."
                    className={FIELD_CLASS}
                  />
                </label>

                {data.fonte === 'Ressurgido' && (
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-sm border-2 border-[#334155] bg-[#3b121b] px-3 py-2 text-xs font-bold uppercase text-[#fca5a5]">
                    <input
                      type="checkbox"
                      checked={data.jaMorriUsada}
                      onChange={e => updateRadiancia({ jaMorriUsada: e.target.checked })}
                      className="size-4 accent-[#dc2626]"
                    />
                    <span>Já Morri Uma Vez usada</span>
                  </label>
                )}
              </div>
            </section>

            <section className={`${PANEL_CLASS} lg:col-span-5`}>
              <ComicSectionHeader title="Profissão & Renda" color="gold" />
              <div className="flex flex-col gap-3">
                <label className={LABEL_CLASS}>
                  <span>Profissão</span>
                  <select
                    value={data.profissao}
                    onChange={e => handleProfissaoChange(e.target.value)}
                    className={FIELD_CLASS}
                  >
                    {RADIANCIA_PROFISSOES.map(p => (
                      <option key={p.name} value={p.name}>
                        {p.name} (${p.renda} · {p.skills.length ? p.skills.join(', ') : '+2 PT livres'})
                      </option>
                    ))}
                  </select>
                </label>

                <label className={LABEL_CLASS}>
                  <span>Renda por Interlúdio ($ dólares)</span>
                  <div className="flex items-center gap-2">
                    <DollarSign size={16} className="shrink-0 text-emerald-400" />
                    <input
                      type="number"
                      value={data.renda}
                      onChange={e => updateRadiancia({ renda: Number(e.target.value) || 0 })}
                      className={FIELD_CLASS}
                    />
                  </div>
                </label>

                <div className={SUBPANEL_CLASS}>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#93c5fd]">
                    Bônus da Profissão
                  </span>
                  <p className="mt-1 text-sm font-semibold text-[#f1f5f9]">
                    {calc.profObj && calc.profObj.skills.length > 0
                      ? `+1 automático em ${calc.profObj.skills.join(' e ')} (fora do limite de PT).`
                      : '+2 PT livres adicionados automaticamente ao total de PT disponíveis.'}
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Tab 3: Essências e Vetores */}
        {activeTab === 'Essências e Vetores' && (
          <div className="flex flex-col gap-5">
            {/* Essências */}
            <section className={PANEL_CLASS}>
              <ComicSectionHeader
                title="Essências"
                color="blue"
                right={
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-sm border border-[#334155] bg-[#090e1a] px-2 py-0.5 font-bold text-[#f1f5f9]">
                      Essências: {data.essencias.length} / {calc.maxEssencias}
                    </span>
                    <SoftBadge
                      active={data.essencias.length > calc.maxEssencias}
                      text="Acima"
                      hint={`Máximo de referência: ${calc.maxEssencias} (2 + ⌊nível ÷ 15⌋)`}
                    />
                    <span
                      className={`rounded-sm border border-[#334155] px-2 py-0.5 font-bold ${
                        calc.essenciaDistributed > calc.essenciaAvailable
                          ? 'bg-[#3b121b] text-[#fca5a5]'
                          : 'bg-[#facc15] text-[#0f172a]'
                      }`}
                    >
                      Pontos de Essência: {calc.essenciaDistributed} / {calc.essenciaAvailable}
                    </span>
                    <label className="inline-flex items-center gap-1 rounded-sm border border-[#334155] bg-[#090e1a] px-2 py-0.5 text-[11px] font-bold text-[#f1f5f9]">
                      <span>Treino:</span>
                      <input
                        type="number"
                        value={Number(data.essenciaTreino || 0)}
                        onChange={e => updateRadiancia({ essenciaTreino: Number(e.target.value) || 0 })}
                        className="w-10 bg-transparent text-center font-bold outline-none"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={addEssencia}
                      className="inline-flex items-center gap-1 rounded-sm border-2 border-[#334155] bg-[#facc15] px-2.5 py-1 text-xs font-bold uppercase text-[#0f172a] hover:bg-[#fde047]"
                    >
                      <Plus size={13} /> Essência
                    </button>
                  </div>
                }
              />
              <p className="mb-3 text-xs font-semibold text-[#94a3b8]">
                Teto de cada Essência: <b>{calc.essenciaCeil}</b> (3 + ⌊nível ÷ 4⌋).
              </p>

              {data.essencias.length === 0 ? (
                <div className="rounded-sm border-2 border-dashed border-[#475569] p-6 text-center text-sm font-medium text-[#94a3b8]">
                  Nenhuma Essência cadastrada ainda. Clique em <b>+ Essência</b> acima.
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {data.essencias.map(ess => {
                    const caps = getEssenciaCaps(ess);
                    const overCeil = ess.valor > calc.essenciaCeil;
                    const badRecebidos = ess.recebidos < ess.valor;
                    const seenTipos = new Set<string>();
                    const dupTipos = new Set<string>();
                    for (const t of ess.tipos) {
                      const k = normalizeTextKey(t);
                      if (seenTipos.has(k)) dupTipos.add(k);
                      seenTipos.add(k);
                    }
                    const physSel = selectedPhysType[ess.id] ?? RADIANCIA_DAMAGE_PHYSICAL[0];
                    const specSel = selectedSpecType[ess.id] ?? RADIANCIA_DAMAGE_SPECIAL[0];

                    return (
                      <div key={ess.id} className={`${SUBPANEL_CLASS} flex flex-col gap-3`}>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                          <label className={`${LABEL_CLASS} sm:col-span-5`}>
                            <span>Nome da Essência</span>
                            <input
                              type="text"
                              value={ess.nome}
                              onChange={e => updateEssencia(ess.id, { nome: e.target.value })}
                              className={FIELD_CLASS}
                            />
                          </label>
                          <label className={`${LABEL_CLASS} sm:col-span-3`}>
                            <span className="flex items-center gap-1">
                              Valor
                              <SoftBadge
                                active={overCeil}
                                text={`>${calc.essenciaCeil}`}
                                hint={`Teto de cada Essência: ${calc.essenciaCeil}`}
                              />
                            </span>
                            <input
                              type="number"
                              value={ess.valor}
                              onChange={e => {
                                const val = Number(e.target.value) || 0;
                                updateEssencia(ess.id, {
                                  valor: val,
                                  recebidos: Math.max(ess.recebidos, val),
                                });
                              }}
                              className={FIELD_CLASS}
                            />
                          </label>
                          <label className={`${LABEL_CLASS} sm:col-span-3`}>
                            <span className="flex items-center gap-1">
                              Pontos recebidos
                              <SoftBadge
                                active={badRecebidos}
                                text="< Valor"
                                hint="Pontos recebidos normalmente nunca ficam menores que o Valor."
                              />
                            </span>
                            <input
                              type="number"
                              value={ess.recebidos}
                              onChange={e => updateEssencia(ess.id, { recebidos: Number(e.target.value) || 0 })}
                              className={FIELD_CLASS}
                            />
                          </label>
                          <div className="flex items-end justify-end sm:col-span-1">
                            <button
                              type="button"
                              onClick={() => removeEssencia(ess.id)}
                              aria-label="Remover Essência"
                              className="rounded-sm border-2 border-[#334155] bg-[#3b121b] p-2 text-[#fca5a5] hover:bg-[#5c1927]"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        {/* Tipos de dano */}
                        <div className="rounded-sm border border-[#283650] bg-[#121c33] p-2.5">
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-bold uppercase text-[#93c5fd]">
                              Tipos de dano: {ess.tipos.length} / {caps.maxTipos}
                            </span>
                            <SoftBadge
                              active={ess.tipos.length > caps.maxTipos}
                              text="Acima do limite"
                              hint={`Limite de referência: ${caps.maxTipos} tipos (mín. 2, sobe a cada 3 pts de Essência).`}
                            />
                          </div>
                          <div className="mb-2 flex flex-wrap gap-1.5">
                            {ess.tipos.map((tp, idx) => {
                              const isDup = dupTipos.has(normalizeTextKey(tp));
                              return (
                                <span
                                  key={`${tp}-${idx}`}
                                  title={isDup ? 'Tipo repetido nesta Essência' : undefined}
                                  className={`inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-xs font-bold ${
                                    isDup
                                      ? 'border-[#ef4444] bg-[#3b121b] text-[#fca5a5]'
                                      : 'border-[#334155] bg-[#172554] text-[#93c5fd]'
                                  }`}
                                >
                                  {isDup && <AlertTriangle size={11} />}
                                  <span>{tp}</span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateEssencia(ess.id, {
                                        tipos: ess.tipos.filter((_, ti) => ti !== idx),
                                      })
                                    }
                                    className="ml-0.5 text-[#94a3b8] hover:text-[#f87171]"
                                  >
                                    ×
                                  </button>
                                </span>
                              );
                            })}
                          </div>
                          <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
                            <div className="flex gap-1">
                              <select
                                value={physSel}
                                onChange={e => setSelectedPhysType(prev => ({ ...prev, [ess.id]: e.target.value }))}
                                className="flex-1 rounded-sm border-2 border-[#334155] bg-[#090e1a] px-2 py-1 text-xs font-semibold"
                              >
                                {RADIANCIA_DAMAGE_PHYSICAL.map(t => (
                                  <option key={t} value={t}>
                                    Físico: {t}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => addDamageType(ess.id, physSel)}
                                className="rounded-sm border-2 border-[#334155] bg-[#1d4ed8] px-2 text-xs font-bold text-white"
                              >
                                +
                              </button>
                            </div>
                            <div className="flex gap-1">
                              <select
                                value={specSel}
                                onChange={e => setSelectedSpecType(prev => ({ ...prev, [ess.id]: e.target.value }))}
                                className="flex-1 rounded-sm border-2 border-[#334155] bg-[#090e1a] px-2 py-1 text-xs font-semibold"
                              >
                                {RADIANCIA_DAMAGE_SPECIAL.map(t => (
                                  <option key={t} value={t}>
                                    Especial: {t}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => addDamageType(ess.id, specSel)}
                                className="rounded-sm border-2 border-[#334155] bg-[#1d4ed8] px-2 text-xs font-bold text-white"
                              >
                                +
                              </button>
                            </div>
                            <div className="flex gap-1">
                              <input
                                type="text"
                                value={customDamageDraft[ess.id] || ''}
                                onChange={e =>
                                  setCustomDamageDraft(prev => ({ ...prev, [ess.id]: e.target.value }))
                                }
                                placeholder="Tipo extra personalizado..."
                                className="flex-1 rounded-sm border-2 border-[#334155] bg-[#090e1a] px-2 py-1 text-xs font-semibold"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  addDamageType(ess.id, customDamageDraft[ess.id] || '');
                                  setCustomDamageDraft(prev => ({ ...prev, [ess.id]: '' }));
                                }}
                                className="rounded-sm border-2 border-[#334155] bg-[#facc15] px-2 text-xs font-bold text-[#0f172a]"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Efeitos & Características essenciais */}
                        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                          {/* Efeitos */}
                          <div className="rounded-sm border border-[#283650] bg-[#121c33] p-2.5">
                            <div className="mb-2 flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold uppercase text-[#93c5fd]">
                                Efeitos: {ess.efeitos.length} / {caps.maxEfeitos}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <SoftBadge
                                  active={ess.efeitos.length > caps.maxEfeitos}
                                  text="Acima"
                                  hint={`Máximo de referência: ${caps.maxEfeitos} efeitos.`}
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateEssencia(ess.id, {
                                      efeitos: [
                                        ...ess.efeitos,
                                        { id: newId(), nome: '', patamar: 'Leve' },
                                      ],
                                    })
                                  }
                                  className="rounded-sm border border-[#334155] bg-[#1d4ed8] px-2 py-0.5 text-[10px] font-bold uppercase text-white"
                                >
                                  + Efeito
                                </button>
                              </div>
                            </div>
                            <div className="flex flex-col gap-1.5">
                              {ess.efeitos.map(ef => {
                                const reqVal = PATAMAR_REQUISITO[ef.patamar] || 1;
                                const inactive = reqVal > ess.valor;
                                return (
                                  <div
                                    key={ef.id}
                                    className={`flex flex-wrap items-center gap-1.5 rounded-sm border p-1.5 ${
                                      inactive ? 'border-[#ef4444]/60 bg-[#2a1117]' : 'border-[#283650] bg-[#090e1a]'
                                    }`}
                                  >
                                    <input
                                      type="text"
                                      placeholder="Nome do efeito"
                                      value={ef.nome}
                                      onChange={e =>
                                        updateEssencia(ess.id, {
                                          efeitos: ess.efeitos.map(x =>
                                            x.id === ef.id ? { ...x, nome: e.target.value } : x
                                          ),
                                        })
                                      }
                                      className="min-w-[120px] flex-1 rounded border border-[#475569] px-2 py-0.5 text-xs font-semibold"
                                    />
                                    <select
                                      value={ef.patamar}
                                      onChange={e =>
                                        updateEssencia(ess.id, {
                                          efeitos: ess.efeitos.map(x =>
                                            x.id === ef.id
                                              ? { ...x, patamar: e.target.value as RadianciaPatamar }
                                              : x
                                          ),
                                        })
                                      }
                                      className="rounded border border-[#475569] bg-[#090e1a] px-1.5 py-0.5 text-xs font-semibold"
                                    >
                                      {PATAMARES.map(pt => (
                                        <option key={pt} value={pt}>
                                          {pt} (req. {PATAMAR_REQUISITO[pt]})
                                        </option>
                                      ))}
                                    </select>
                                    <SoftBadge
                                      active={inactive}
                                      text="Inativo"
                                      hint={`Patamar ${ef.patamar} pede Essência ${reqVal} (atual: ${ess.valor}).`}
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateEssencia(ess.id, {
                                          efeitos: ess.efeitos.filter(x => x.id !== ef.id),
                                        })
                                      }
                                      className="text-xs font-bold text-[#94a3b8] hover:text-[#f87171]"
                                    >
                                      ×
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Características essenciais */}
                          <div className="rounded-sm border border-[#283650] bg-[#121c33] p-2.5">
                            <div className="mb-2 flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold uppercase text-[#93c5fd]">
                                Características essenciais: {ess.caracteristicas.length} / {caps.maxCaracteristicas}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <SoftBadge
                                  active={ess.caracteristicas.length > caps.maxCaracteristicas}
                                  text="Acima"
                                  hint={`Máximo de referência: ${caps.maxCaracteristicas} características.`}
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateEssencia(ess.id, {
                                      caracteristicas: [
                                        ...ess.caracteristicas,
                                        {
                                          id: newId(),
                                          nome: '',
                                          tipo: 'Passiva',
                                          requisito: 1,
                                          peCost: 0,
                                          descricao: '',
                                        },
                                      ],
                                    })
                                  }
                                  className="rounded-sm border border-[#334155] bg-[#1d4ed8] px-2 py-0.5 text-[10px] font-bold uppercase text-white"
                                >
                                  + Característica
                                </button>
                              </div>
                            </div>
                            <div className="flex flex-col gap-2">
                              {ess.caracteristicas.map(car => {
                                const inactive = Number(car.requisito || 0) > ess.valor;
                                return (
                                  <div
                                    key={car.id}
                                    className={`flex flex-col gap-1.5 rounded-sm border p-2 ${
                                      inactive ? 'border-[#ef4444]/60 bg-[#2a1117]' : 'border-[#283650] bg-[#090e1a]'
                                    }`}
                                  >
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <input
                                        type="text"
                                        placeholder="Nome"
                                        value={car.nome}
                                        onChange={e =>
                                          updateEssencia(ess.id, {
                                            caracteristicas: ess.caracteristicas.map(x =>
                                              x.id === car.id ? { ...x, nome: e.target.value } : x
                                            ),
                                          })
                                        }
                                        className="min-w-[110px] flex-1 rounded border border-[#475569] px-2 py-0.5 text-xs font-bold"
                                      />
                                      <select
                                        value={car.tipo}
                                        onChange={e =>
                                          updateEssencia(ess.id, {
                                            caracteristicas: ess.caracteristicas.map(x =>
                                              x.id === car.id
                                                ? { ...x, tipo: e.target.value as 'Passiva' | 'Ativa' }
                                                : x
                                            ),
                                          })
                                        }
                                        className="rounded border border-[#475569] bg-[#090e1a] px-1.5 py-0.5 text-xs font-semibold"
                                      >
                                        <option value="Passiva">Passiva</option>
                                        <option value="Ativa">Ativa</option>
                                      </select>
                                      <label className="inline-flex items-center gap-1 text-[10px] font-bold">
                                        <span>Req:</span>
                                        <input
                                          type="number"
                                          value={car.requisito}
                                          onChange={e =>
                                            updateEssencia(ess.id, {
                                              caracteristicas: ess.caracteristicas.map(x =>
                                                x.id === car.id
                                                  ? { ...x, requisito: Number(e.target.value) || 0 }
                                                  : x
                                              ),
                                            })
                                          }
                                          className="w-11 rounded border border-[#475569] px-1 py-0.5 text-center"
                                        />
                                      </label>
                                      {car.tipo === 'Ativa' && (
                                        <label className="inline-flex items-center gap-1 text-[10px] font-bold">
                                          <span>PE:</span>
                                          <input
                                            type="number"
                                            value={car.peCost}
                                            onChange={e =>
                                              updateEssencia(ess.id, {
                                                caracteristicas: ess.caracteristicas.map(x =>
                                                  x.id === car.id
                                                    ? { ...x, peCost: Number(e.target.value) || 0 }
                                                    : x
                                                ),
                                              })
                                            }
                                            className="w-11 rounded border border-[#475569] px-1 py-0.5 text-center"
                                          />
                                        </label>
                                      )}
                                      <SoftBadge
                                        active={inactive}
                                        text="Inativa"
                                        hint={`Requisito ${car.requisito} está acima do valor da Essência (${ess.valor}).`}
                                      />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateEssencia(ess.id, {
                                            caracteristicas: ess.caracteristicas.filter(x => x.id !== car.id),
                                          })
                                        }
                                        className="text-xs font-bold text-[#94a3b8] hover:text-[#f87171]"
                                      >
                                        ×
                                      </button>
                                    </div>
                                    <textarea
                                      rows={2}
                                      placeholder="Descrição"
                                      value={car.descricao}
                                      onChange={e =>
                                        updateEssencia(ess.id, {
                                          caracteristicas: ess.caracteristicas.map(x =>
                                            x.id === car.id ? { ...x, descricao: e.target.value } : x
                                          ),
                                        })
                                      }
                                      className="w-full rounded border border-[#283650] px-2 py-1 text-xs"
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Vetores */}
            <section className={PANEL_CLASS}>
              <ComicSectionHeader
                title="Vetores"
                color="red"
                right={
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-sm border border-[#334155] px-2 py-0.5 font-bold ${
                        calc.vetorDistributed > calc.vetorAvailable
                          ? 'bg-[#3b121b] text-[#fca5a5]'
                          : 'bg-[#facc15] text-[#0f172a]'
                      }`}
                    >
                      Pontos de Vetor: {calc.vetorDistributed} / {calc.vetorAvailable}
                    </span>
                    <label className="inline-flex items-center gap-1 rounded-sm border border-[#334155] bg-[#090e1a] px-2 py-0.5 text-[11px] font-bold text-[#f1f5f9]">
                      <span>Treino:</span>
                      <input
                        type="number"
                        value={Number(data.vetorTreino || 0)}
                        onChange={e => updateRadiancia({ vetorTreino: Number(e.target.value) || 0 })}
                        className="w-10 bg-transparent text-center font-bold outline-none"
                      />
                    </label>
                  </div>
                }
              />
              <p className="mb-3 text-xs font-semibold text-[#94a3b8]">
                Teto de cada Vetor: <b>{calc.vetorCeil}</b> (1 + ⌊nível ÷ 8⌋).
              </p>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {RADIANCIA_VETORES_META.map(meta => {
                  const val = data.vetores[meta.key];
                  const over = val > calc.vetorCeil;
                  return (
                    <div
                      key={meta.key}
                      className={`flex items-center justify-between gap-3 rounded-sm border-2 p-2.5 ${
                        over ? 'border-[#ef4444] bg-[#2a1117]' : 'border-[#334155] bg-[#090e1a]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 font-['Oswald'] text-sm font-bold uppercase text-[#93c5fd]">
                          <span>{meta.label}</span>
                          <SoftBadge
                            active={over}
                            text={`>${calc.vetorCeil}`}
                            hint={`Teto de cada Vetor: ${calc.vetorCeil}`}
                          />
                        </div>
                        <p className="text-xs font-medium text-[#94a3b8]">{meta.describe(val)}</p>
                      </div>
                      <input
                        type="number"
                        aria-label={`Vetor ${meta.label}`}
                        value={val}
                        onChange={e =>
                          updateRadiancia({
                            vetores: { ...data.vetores, [meta.key]: Number(e.target.value) || 0 },
                          })
                        }
                        className="w-16 rounded-sm border-2 border-[#334155] bg-[#262009] px-2 py-1 text-center font-['Oswald'] text-lg font-bold"
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* Tab 4: Traços e Talentos */}
        {activeTab === 'Traços e Talentos' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Traços */}
            <section className={PANEL_CLASS}>
              <ComicSectionHeader
                title="Traços"
                color="blue"
                right={
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-sm border border-[#334155] bg-[#facc15] px-2 py-0.5 font-bold text-[#0f172a]">
                      Traços: {data.tracos.length} / {calc.tracosAvailable}
                    </span>
                    <SoftBadge
                      active={data.tracos.length > calc.tracosAvailable}
                      text="Acima"
                      hint={`Máximo de referência: 2 + ⌊nível ÷ 2⌋ + treino = ${calc.tracosAvailable}`}
                    />
                    <label className="inline-flex items-center gap-1 rounded-sm border border-[#334155] bg-[#090e1a] px-2 py-0.5 text-[11px] font-bold text-[#f1f5f9]">
                      <span>Treino:</span>
                      <input
                        type="number"
                        value={Number(data.tracosTreino || 0)}
                        onChange={e => updateRadiancia({ tracosTreino: Number(e.target.value) || 0 })}
                        className="w-10 bg-transparent text-center font-bold outline-none"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateRadiancia({
                          tracos: [
                            ...data.tracos,
                            { id: newId(), nome: '', grupo: '', nivelMinimo: 1, requisito: '', efeito: '' },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-sm border-2 border-[#334155] bg-[#090e1a] px-2 py-0.5 text-xs font-bold uppercase text-[#f1f5f9]"
                    >
                      <Plus size={12} /> Traço
                    </button>
                  </div>
                }
              />
              <p className="mb-3 text-xs font-semibold text-[#94a3b8]">Máximo de nível + 1 ({calc.level + 1}).</p>
              <div className="flex flex-col gap-3">
                {data.tracos.map(item => {
                  const aboveLevel = Number(item.nivelMinimo || 0) > calc.level;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-sm border-2 p-3 ${
                        aboveLevel ? 'border-[#ef4444] bg-[#2a1117]' : 'border-[#334155] bg-[#090e1a]'
                      }`}
                    >
                      <div className="mb-2 grid grid-cols-1 gap-2 sm:grid-cols-12">
                        <input
                          type="text"
                          placeholder="Nome do Traço"
                          value={item.nome}
                          onChange={e =>
                            updateRadiancia({
                              tracos: data.tracos.map(x => (x.id === item.id ? { ...x, nome: e.target.value } : x)),
                            })
                          }
                          className={`${FIELD_CLASS} sm:col-span-5`}
                        />
                        <input
                          type="text"
                          placeholder="Grupo"
                          value={item.grupo}
                          onChange={e =>
                            updateRadiancia({
                              tracos: data.tracos.map(x => (x.id === item.id ? { ...x, grupo: e.target.value } : x)),
                            })
                          }
                          className={`${FIELD_CLASS} sm:col-span-4`}
                        />
                        <div className="flex items-center gap-1 sm:col-span-3">
                          <input
                            type="number"
                            title="Nível mínimo"
                            value={item.nivelMinimo}
                            onChange={e =>
                              updateRadiancia({
                                tracos: data.tracos.map(x =>
                                  x.id === item.id ? { ...x, nivelMinimo: Number(e.target.value) || 0 } : x
                                ),
                              })
                            }
                            className="w-14 rounded-sm border-2 border-[#334155] bg-[#090e1a] px-1.5 py-1 text-center text-xs font-bold"
                          />
                          <SoftBadge
                            active={aboveLevel}
                            text="Acima do nível"
                            hint={`Nível mínimo (${item.nivelMinimo}) maior que o nível da ficha (${calc.level}).`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateRadiancia({ tracos: data.tracos.filter(x => x.id !== item.id) })
                            }
                            className="ml-auto rounded border border-[#334155] bg-[#3b121b] p-1 text-[#fca5a5]"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        placeholder="Requisito"
                        value={item.requisito}
                        onChange={e =>
                          updateRadiancia({
                            tracos: data.tracos.map(x =>
                              x.id === item.id ? { ...x, requisito: e.target.value } : x
                            ),
                          })
                        }
                        className={`${FIELD_CLASS} mb-2`}
                      />
                      <textarea
                        rows={2}
                        placeholder="Efeito"
                        value={item.efeito}
                        onChange={e =>
                          updateRadiancia({
                            tracos: data.tracos.map(x =>
                              x.id === item.id ? { ...x, efeito: e.target.value } : x
                            ),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Talentos */}
            <section className={PANEL_CLASS}>
              <ComicSectionHeader
                title="Talentos"
                color="red"
                right={
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-sm border border-[#334155] bg-[#facc15] px-2 py-0.5 font-bold text-[#0f172a]">
                      Talentos: {data.talentos.length} / {calc.talentosAvailable}
                    </span>
                    <SoftBadge
                      active={data.talentos.length > calc.talentosAvailable}
                      text="Acima"
                      hint={`Máximo de referência: 1 + ⌊(nível − 1) ÷ 2⌋ + treino = ${calc.talentosAvailable}`}
                    />
                    <label className="inline-flex items-center gap-1 rounded-sm border border-[#334155] bg-[#090e1a] px-2 py-0.5 text-[11px] font-bold text-[#f1f5f9]">
                      <span>Treino:</span>
                      <input
                        type="number"
                        value={Number(data.talentosTreino || 0)}
                        onChange={e => updateRadiancia({ talentosTreino: Number(e.target.value) || 0 })}
                        className="w-10 bg-transparent text-center font-bold outline-none"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateRadiancia({
                          talentos: [
                            ...data.talentos,
                            { id: newId(), nome: '', grupo: '', nivelMinimo: 1, requisito: '', efeito: '' },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-sm border-2 border-[#334155] bg-[#090e1a] px-2 py-0.5 text-xs font-bold uppercase text-[#f1f5f9]"
                    >
                      <Plus size={12} /> Talento
                    </button>
                  </div>
                }
              />
              <p className="mb-3 text-xs font-semibold text-[#94a3b8]">Máximo de nível + 1 ({calc.level + 1}).</p>
              <div className="flex flex-col gap-3">
                {data.talentos.map(item => {
                  const aboveLevel = Number(item.nivelMinimo || 0) > calc.level;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-sm border-2 p-3 ${
                        aboveLevel ? 'border-[#ef4444] bg-[#2a1117]' : 'border-[#334155] bg-[#090e1a]'
                      }`}
                    >
                      <div className="mb-2 grid grid-cols-1 gap-2 sm:grid-cols-12">
                        <input
                          type="text"
                          placeholder="Nome do Talento"
                          value={item.nome}
                          onChange={e =>
                            updateRadiancia({
                              talentos: data.talentos.map(x =>
                                x.id === item.id ? { ...x, nome: e.target.value } : x
                              ),
                            })
                          }
                          className={`${FIELD_CLASS} sm:col-span-5`}
                        />
                        <input
                          type="text"
                          placeholder="Grupo"
                          value={item.grupo}
                          onChange={e =>
                            updateRadiancia({
                              talentos: data.talentos.map(x =>
                                x.id === item.id ? { ...x, grupo: e.target.value } : x
                              ),
                            })
                          }
                          className={`${FIELD_CLASS} sm:col-span-4`}
                        />
                        <div className="flex items-center gap-1 sm:col-span-3">
                          <input
                            type="number"
                            title="Nível mínimo"
                            value={item.nivelMinimo}
                            onChange={e =>
                              updateRadiancia({
                                talentos: data.talentos.map(x =>
                                  x.id === item.id ? { ...x, nivelMinimo: Number(e.target.value) || 0 } : x
                                ),
                              })
                            }
                            className="w-14 rounded-sm border-2 border-[#334155] bg-[#090e1a] px-1.5 py-1 text-center text-xs font-bold"
                          />
                          <SoftBadge
                            active={aboveLevel}
                            text="Acima do nível"
                            hint={`Nível mínimo (${item.nivelMinimo}) maior que o nível da ficha (${calc.level}).`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateRadiancia({ talentos: data.talentos.filter(x => x.id !== item.id) })
                            }
                            className="ml-auto rounded border border-[#334155] bg-[#3b121b] p-1 text-[#fca5a5]"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        placeholder="Requisito"
                        value={item.requisito}
                        onChange={e =>
                          updateRadiancia({
                            talentos: data.talentos.map(x =>
                              x.id === item.id ? { ...x, requisito: e.target.value } : x
                            ),
                          })
                        }
                        className={`${FIELD_CLASS} mb-2`}
                      />
                      <textarea
                        rows={2}
                        placeholder="Efeito"
                        value={item.efeito}
                        onChange={e =>
                          updateRadiancia({
                            talentos: data.talentos.map(x =>
                              x.id === item.id ? { ...x, efeito: e.target.value } : x
                            ),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* Tab 5: Fraturas */}
        {activeTab === 'Fraturas' && (
          <section className={PANEL_CLASS}>
            <ComicSectionHeader
              title="Fraturas"
              color="red"
              right={
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-sm border border-[#334155] bg-[#090e1a] px-2 py-0.5 text-xs font-bold text-[#fca5a5]">
                    PV perdidos por Fratura: −{calc.effectivePvFratura} · PE: −{calc.effectivePeFratura}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next: RadianciaFratura = {
                        id: newId(),
                        nome: RADIANCIA_FRATURAS[0],
                        nivelAnotado: calc.level,
                        perdido: '',
                        recuperada: false,
                      };
                      updateRadiancia({ fraturas: [...data.fraturas, next] });
                    }}
                    className="inline-flex items-center gap-1 rounded-sm border-2 border-[#334155] bg-[#facc15] px-2.5 py-1 text-xs font-bold uppercase text-[#0f172a]"
                  >
                    <Plus size={12} /> Fratura
                  </button>
                </div>
              }
            />

            <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className={LABEL_CLASS}>
                <span>Ajuste manual — PV perdidos por Fratura</span>
                <input
                  type="number"
                  value={data.pvFratura}
                  onChange={e => updateRadiancia({ pvFratura: Number(e.target.value) || 0 })}
                  className={FIELD_CLASS}
                />
              </label>
              <label className={LABEL_CLASS}>
                <span>Ajuste manual — PE perdidos por Fratura</span>
                <input
                  type="number"
                  value={data.peFratura}
                  onChange={e => updateRadiancia({ peFratura: Number(e.target.value) || 0 })}
                  className={FIELD_CLASS}
                />
              </label>
            </div>

            {data.fraturas.length === 0 ? (
              <div className="rounded-sm border-2 border-dashed border-[#475569] p-6 text-center text-sm font-medium text-[#94a3b8]">
                Nenhuma Fratura anotada.
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {data.fraturas.map((f, idx) => {
                  const autoLoss = Math.ceil(Math.max(1, Number(f.nivelAnotado || 1)) / 2);
                  const autoTag =
                    f.nome === 'Costela Partida'
                      ? `−${autoLoss} PV máx. (nível ${f.nivelAnotado})`
                      : f.nome === 'Nervo Queimado'
                        ? `−${autoLoss} PE máx. (nível ${f.nivelAnotado})`
                        : '';
                  return (
                    <div
                      key={idx}
                      className={`grid grid-cols-1 items-center gap-2 rounded-sm border-2 border-[#334155] p-2.5 sm:grid-cols-12 ${
                        f.recuperada ? 'bg-[#1b2740] opacity-70' : 'bg-[#090e1a]'
                      }`}
                    >
                      <select
                        value={f.nome}
                        onChange={e =>
                          updateRadiancia({
                            fraturas: data.fraturas.map((x, i) =>
                              i === idx ? { ...x, nome: e.target.value } : x
                            ),
                          })
                        }
                        className={`${FIELD_CLASS} sm:col-span-3 ${f.recuperada ? 'line-through' : ''}`}
                      >
                        {RADIANCIA_FRATURAS.map(name => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </select>
                      <label className="flex items-center gap-1 text-xs font-bold sm:col-span-2">
                        <span>Nív.:</span>
                        <input
                          type="number"
                          value={f.nivelAnotado}
                          onChange={e =>
                            updateRadiancia({
                              fraturas: data.fraturas.map((x, i) =>
                                i === idx ? { ...x, nivelAnotado: Number(e.target.value) || 1 } : x
                              ),
                            })
                          }
                          className="w-14 rounded-sm border-2 border-[#334155] bg-[#090e1a] px-1.5 py-1 text-center text-xs font-bold"
                        />
                      </label>
                      <div className="sm:col-span-4">
                        <input
                          type="text"
                          placeholder="O que foi perdido..."
                          value={f.perdido}
                          onChange={e =>
                            updateRadiancia({
                              fraturas: data.fraturas.map((x, i) =>
                                i === idx ? { ...x, perdido: e.target.value } : x
                              ),
                            })
                          }
                          className={`${FIELD_CLASS} ${f.recuperada ? 'line-through' : ''}`}
                        />
                        {autoTag && (
                          <span className={`mt-1 block text-[11px] font-bold text-[#fca5a5] ${f.recuperada ? 'line-through' : ''}`}>
                            Calculado: {autoTag}
                          </span>
                        )}
                      </div>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold uppercase sm:col-span-2">
                        <input
                          type="checkbox"
                          checked={f.recuperada}
                          onChange={e =>
                            updateRadiancia({
                              fraturas: data.fraturas.map((x, i) =>
                                i === idx ? { ...x, recuperada: e.target.checked } : x
                              ),
                            })
                          }
                          className="size-4 accent-[#1d4ed8]"
                        />
                        <span>Recuperada</span>
                      </label>
                      <div className="flex justify-end sm:col-span-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateRadiancia({
                              fraturas: data.fraturas.filter((_, i) => i !== idx),
                            })
                          }
                          className="rounded border border-[#334155] bg-[#3b121b] p-1.5 text-[#fca5a5]"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Tab 6: Inventário & Itens Forjados */}
        {activeTab === 'Inventário' && (
          <div className="flex flex-col gap-5">
            <OficinaCodeBar character={character} onApply={onChange} />

            <section className={PANEL_CLASS}>
              <ComicSectionHeader
                title="Inventário & Equipamento"
                color="blue"
                right={
                  <button
                    type="button"
                    onClick={() =>
                      updateRadiancia({
                        itens: [
                          ...(data.itens || []),
                          {
                            id: newId(),
                            nome: '',
                            parte: 'Nenhuma',
                            legalidade: 'L',
                            preco: 0,
                            defesa: 0,
                            rd: 0,
                            descricao: '',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-sm border-2 border-[#334155] bg-[#facc15] px-2.5 py-1 text-xs font-bold uppercase text-[#0f172a]"
                  >
                    <Plus size={12} /> Item
                  </button>
                }
              />

              <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className={LABEL_CLASS}>
                  <span>Dinheiro ($ dólares)</span>
                  <input
                    type="number"
                    value={Number(data.dinheiro || 0)}
                    onChange={e => updateRadiancia({ dinheiro: Number(e.target.value) || 0 })}
                    className={FIELD_CLASS}
                  />
                </label>
                <label className={LABEL_CLASS}>
                  <span>Recursos</span>
                  <input
                    type="number"
                    value={Number(data.recursos || 0)}
                    onChange={e => updateRadiancia({ recursos: Number(e.target.value) || 0 })}
                    className={FIELD_CLASS}
                  />
                </label>
              </div>

              <div className="flex flex-col gap-3">
                {(data.itens || []).map(it => {
                  const leg = LEGALITIES.find(l => l.value === it.legalidade) || LEGALITIES[0];
                  return (
                    <div key={it.id} className={`${SUBPANEL_CLASS} flex flex-col gap-2`}>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                        <input
                          type="text"
                          placeholder="Nome do item"
                          value={it.nome}
                          onChange={e =>
                            updateRadiancia({
                              itens: (data.itens || []).map(x =>
                                x.id === it.id ? { ...x, nome: e.target.value } : x
                              ),
                            })
                          }
                          className={`${FIELD_CLASS} sm:col-span-4`}
                        />
                        <select
                          value={it.parte}
                          onChange={e =>
                            updateRadiancia({
                              itens: (data.itens || []).map(x =>
                                x.id === it.id ? { ...x, parte: e.target.value as RadianciaPart } : x
                              ),
                            })
                          }
                          className={`${FIELD_CLASS} sm:col-span-2`}
                        >
                          {PARTS.map(p => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                        <div className="flex items-center gap-1 sm:col-span-2">
                          <select
                            value={it.legalidade}
                            onChange={e =>
                              updateRadiancia({
                                itens: (data.itens || []).map(x =>
                                  x.id === it.id
                                    ? { ...x, legalidade: e.target.value as RadianciaLegality }
                                    : x
                                ),
                              })
                            }
                            className={`w-full rounded-sm border-2 px-2 py-1.5 text-xs font-bold ${leg.cls}`}
                          >
                            {LEGALITIES.map(l => (
                              <option key={l.value} value={l.value}>
                                {l.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <label className="flex items-center gap-1 text-xs font-bold sm:col-span-1">
                          <span>$</span>
                          <input
                            type="number"
                            title="Preço de tabela ($)"
                            value={it.preco}
                            onChange={e =>
                              updateRadiancia({
                                itens: (data.itens || []).map(x =>
                                  x.id === it.id ? { ...x, preco: Number(e.target.value) || 0 } : x
                                ),
                              })
                            }
                            className="w-full rounded-sm border-2 border-[#334155] bg-[#090e1a] px-1 py-1 text-center text-xs font-bold"
                          />
                        </label>
                        <label className="flex items-center gap-1 text-xs font-bold sm:col-span-1">
                          <span>Def</span>
                          <input
                            type="number"
                            title="Defesa (soma na Defesa de itens)"
                            value={Number(it.defesa || 0)}
                            onChange={e =>
                              updateRadiancia({
                                itens: (data.itens || []).map(x =>
                                  x.id === it.id ? { ...x, defesa: Number(e.target.value) || 0 } : x
                                ),
                              })
                            }
                            className="w-full rounded-sm border-2 border-[#334155] bg-[#090e1a] px-1 py-1 text-center text-xs font-bold"
                          />
                        </label>
                        <label className="flex items-center gap-1 text-xs font-bold sm:col-span-1">
                          <span>RD</span>
                          <input
                            type="number"
                            title="Redução de Dano (RD)"
                            value={Number(it.rd || 0)}
                            onChange={e =>
                              updateRadiancia({
                                itens: (data.itens || []).map(x =>
                                  x.id === it.id ? { ...x, rd: Number(e.target.value) || 0 } : x
                                ),
                              })
                            }
                            className="w-full rounded-sm border-2 border-[#334155] bg-[#090e1a] px-1 py-1 text-center text-xs font-bold"
                          />
                        </label>
                        <div className="flex justify-end sm:col-span-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateRadiancia({ itens: (data.itens || []).filter(x => x.id !== it.id) })
                            }
                            className="rounded border border-[#334155] bg-[#3b121b] p-1.5 text-[#fca5a5]"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Descrição do item..."
                        value={it.descricao}
                        onChange={e =>
                          updateRadiancia({
                            itens: (data.itens || []).map(x =>
                              x.id === it.id ? { ...x, descricao: e.target.value } : x
                            ),
                          })
                        }
                        className={FIELD_CLASS}
                      />
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Itens forjados */}
            <section className={PANEL_CLASS}>
              <ComicSectionHeader
                title="Itens Forjados (Forjar Item)"
                color="gold"
                right={
                  <button
                    type="button"
                    onClick={() => {
                      const firstEss = data.essencias[0];
                      const next: RadianciaItemForjado = {
                        id: newId(),
                        nome: '',
                        essenciaId: firstEss?.id || '',
                        essenciaNome: firstEss?.nome || '',
                        preco: 0,
                      };
                      updateRadiancia({ itensForjados: [...data.itensForjados, next] });
                    }}
                    className="inline-flex items-center gap-1 rounded-sm border-2 border-[#334155] bg-[#090e1a] px-2.5 py-1 text-xs font-bold uppercase text-[#f1f5f9]"
                  >
                    <Hammer size={12} /> Item Forjado
                  </button>
                }
              />
              <p className="mb-3 text-xs font-semibold text-[#94a3b8]">
                Referência: máximo de ⌈valor da Essência ÷ 3⌉ itens forjados por Essência, preço até 50 × valor da Essência ($).
              </p>
              <div className="flex flex-col gap-2.5">
                {data.itensForjados.map(fi => {
                  const matchedEss =
                    data.essencias.find(e => e.id === fi.essenciaId) ||
                    data.essencias.find(e => normalizeTextKey(e.nome) === normalizeTextKey(fi.essenciaNome));
                  const essVal = matchedEss ? Number(matchedEss.valor || 0) : 0;
                  const maxForjadosEss = Math.ceil(essVal / 3);
                  const maxPrecoEss = 50 * essVal;
                  const countFromEss = matchedEss
                    ? data.itensForjados.filter(
                        x =>
                          x.essenciaId === matchedEss.id ||
                          normalizeTextKey(x.essenciaNome) === normalizeTextKey(matchedEss.nome)
                      ).length
                    : 0;
                  const overCount = Boolean(matchedEss && countFromEss > maxForjadosEss);
                  const overPrice = Boolean(matchedEss && Number(fi.preco || 0) > maxPrecoEss);

                  return (
                    <div
                      key={fi.id}
                      className={`grid grid-cols-1 items-center gap-2 rounded-sm border-2 p-2.5 sm:grid-cols-12 ${
                        overCount || overPrice ? 'border-[#ef4444] bg-[#2a1117]' : 'border-[#334155] bg-[#090e1a]'
                      }`}
                    >
                      <input
                        type="text"
                        placeholder="Nome do item forjado"
                        value={fi.nome}
                        onChange={e =>
                          updateRadiancia({
                            itensForjados: data.itensForjados.map(x =>
                              x.id === fi.id ? { ...x, nome: e.target.value } : x
                            ),
                          })
                        }
                        className={`${FIELD_CLASS} sm:col-span-4`}
                      />
                      <div className="sm:col-span-4">
                        {data.essencias.length > 0 ? (
                          <select
                            value={fi.essenciaId}
                            onChange={e => {
                              const found = data.essencias.find(es => es.id === e.target.value);
                              updateRadiancia({
                                itensForjados: data.itensForjados.map(x =>
                                  x.id === fi.id
                                    ? {
                                        ...x,
                                        essenciaId: e.target.value,
                                        essenciaNome: found?.nome || '',
                                      }
                                    : x
                                ),
                              });
                            }}
                            className={FIELD_CLASS}
                          >
                            <option value="">Selecionar Essência...</option>
                            {data.essencias.map(es => (
                              <option key={es.id} value={es.id}>
                                {es.nome} (valor {es.valor})
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            placeholder="Essência de origem"
                            value={fi.essenciaNome}
                            onChange={e =>
                              updateRadiancia({
                                itensForjados: data.itensForjados.map(x =>
                                  x.id === fi.id ? { ...x, essenciaNome: e.target.value } : x
                                ),
                              })
                            }
                            className={FIELD_CLASS}
                          />
                        )}
                      </div>
                      <label className="flex items-center gap-1 text-xs font-bold sm:col-span-3">
                        <span>$</span>
                        <input
                          type="number"
                          value={fi.preco}
                          onChange={e =>
                            updateRadiancia({
                              itensForjados: data.itensForjados.map(x =>
                                x.id === fi.id ? { ...x, preco: Number(e.target.value) || 0 } : x
                              ),
                            })
                          }
                          className={FIELD_CLASS}
                        />
                        <SoftBadge
                          active={overPrice}
                          text={`>$${maxPrecoEss}`}
                          hint={`Preço máximo de referência: $${maxPrecoEss} (50 × valor ${essVal}).`}
                        />
                        <SoftBadge
                          active={overCount}
                          text={`>${maxForjadosEss}`}
                          hint={`Máximo de referência: ${maxForjadosEss} itens forjados dessa Essência (⌈${essVal} ÷ 3⌉).`}
                        />
                      </label>
                      <div className="flex justify-end sm:col-span-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateRadiancia({
                              itensForjados: data.itensForjados.filter(x => x.id !== fi.id),
                            })
                          }
                          className="rounded border border-[#334155] bg-[#3b121b] p-1.5 text-[#fca5a5]"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
