/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CharacterSheet } from './types';

export const SUPPLEMENT_OPTIONS = [
  { value: 'modulo-basico', label: 'Personagem do Módulo Básico' },
  { value: 'quatro-elementos', label: 'Personagem do Suplemento 4 Elementos' },
  { value: 'infames-condutores', label: 'Personagem do Suplemento Infames Condutores' },
  { value: 'fading-humans', label: 'Personagem do Suplemento Fading Humans' },
  { value: 'ad-astra', label: 'Personagem do Suplemento Ad Astra' },
  { value: 'nave', label: 'Nave (Suplemento Ad Astra)' },
  { value: 'nova-ruvia', label: 'Personagem do Suplemento Nova Rúvia' },
  { value: 'portadores-milagres', label: 'Personagem do Suplemento Portadores de Milagres' },
  { value: 'eidos', label: 'Personagem do Suplemento Eidos' },
  { value: 'phantom-signal', label: 'Personagem do Suplemento Phantom Signal' },
  { value: 'radiancia', label: 'Personagem do Suplemento Radiância' },
] as const;

export const RADIANCIA_FONTES = [
  { name: 'Inato', mods: { vigor: 1, expressao: 1 }, hasChoice: true, pvBase: 6, peBase: 3, skBase: 3, abilityName: 'Sangue Desperto' },
  { name: 'Cobaia', mods: { vigor: 2, forca: 1 }, pvBase: 8, peBase: 2, skBase: 2, abilityName: 'Recalibração' },
  { name: 'Acidente', mods: { expressao: 2, vigor: 1 }, pvBase: 5, peBase: 5, skBase: 2, abilityName: 'Sobrecarga' },
  { name: 'Blindado', mods: { intelecto: 2, destreza: 1 }, pvBase: 5, peBase: 3, skBase: 4, abilityName: 'Oficina' },
  { name: 'Construto', mods: { intelecto: 2, vigor: 2, carisma: -1 }, pvBase: 7, peBase: 2, skBase: 3, abilityName: 'Reconstrução' },
  { name: 'Ápice Humano', mods: { forca: 1, destreza: 1, intelecto: 1 }, pvBase: 6, peBase: 1, skBase: 5, abilityName: 'Disciplina' },
  { name: 'Arcano', mods: { expressao: 2, intelecto: 1 }, pvBase: 4, peBase: 5, skBase: 3, abilityName: 'Ritual' },
  { name: 'Divino', mods: { forca: 1, carisma: 1, expressao: 1 }, pvBase: 6, peBase: 4, skBase: 2, abilityName: 'Graça' },
  { name: 'Ressurgido', mods: { vigor: 2, expressao: 1 }, pvBase: 8, peBase: 2, skBase: 2, abilityName: 'Já Morri Uma Vez' },
  { name: 'Alienígena', mods: { forca: 2, vigor: 1 }, pvBase: 8, peBase: 1, skBase: 3, abilityName: 'Fisiologia Estranha' },
  { name: 'Simbionte', mods: { forca: 1, destreza: 1, vigor: 1 }, pvBase: 7, peBase: 3, skBase: 2, abilityName: 'Fome do Simbionte' },
  { name: 'Portador de Artefato', mods: { expressao: 2, carisma: 1 }, pvBase: 4, peBase: 6, skBase: 2, abilityName: 'Ressonância' },
] as const;

export const RADIANCIA_PROFISSOES = [
  { name: 'Estudante', renda: 10, skills: ['Conhecimento', 'Ciências'] as const },
  { name: 'Religioso', renda: 15, skills: ['Teologia', 'Intuição'] as const },
  { name: 'Entregador', renda: 15, skills: ['Direção', 'Manha'] as const },
  { name: 'Atendente', renda: 15, skills: ['Diplomacia', 'Atuação'] as const },
  { name: 'Artista', renda: 20, skills: ['Atuação', 'Cultura'] as const },
  { name: 'Segurança', renda: 20, skills: ['Luta', 'Percepção'] as const },
  { name: 'Mecânico', renda: 25, skills: ['Engenharia', 'Direção'] as const },
  { name: 'Professor', renda: 25, skills: ['Conhecimento', 'Diplomacia'] as const },
  { name: 'Criminoso', renda: 25, skills: ['Ladinagem', 'Furtividade'] as const },
  { name: 'Policial', renda: 30, skills: ['Pontaria', 'Intimidação'] as const },
  { name: 'Bombeiro', renda: 30, skills: ['Atletismo', 'Medicina'] as const },
  { name: 'Enfermeiro', renda: 30, skills: ['Medicina', 'Intuição'] as const },
  { name: 'Jornalista', renda: 30, skills: ['Percepção', 'Diplomacia'] as const },
  { name: 'Detetive particular', renda: 30, skills: ['Percepção', 'Manha'] as const },
  { name: 'Atleta', renda: 30, skills: ['Atletismo', 'Acrobacia'] as const },
  { name: 'Militar', renda: 35, skills: ['Pontaria', 'Tática'] as const },
  { name: 'Programador', renda: 35, skills: ['Computação', 'Ciências'] as const },
  { name: 'Advogado', renda: 45, skills: ['Burocracia', 'Política'] as const },
  { name: 'Engenheiro', renda: 45, skills: ['Engenharia', 'Ciências'] as const },
  { name: 'Cientista', renda: 45, skills: ['Ciências', 'Computação'] as const },
  { name: 'Médico', renda: 50, skills: ['Medicina', 'Ciências'] as const },
  { name: 'Empresário', renda: 60, skills: ['Diplomacia', 'Política'] as const },
  { name: 'Herdeiro', renda: 60, skills: ['Cultura', 'Jogatina'] as const },
  { name: 'Nenhuma', renda: 0, skills: [] as const },
] as const;

export const RADIANCIA_DAMAGE_PHYSICAL = ['Cortante', 'Perfurante', 'Concussivo'] as const;
export const RADIANCIA_DAMAGE_SPECIAL = [
  'Fogo', 'Frio', 'Elétrico', 'Ácido', 'Tóxico', 'Sônico',
  'Radiante', 'Sombrio', 'Necrótico', 'Psíquico', 'Gravitacional', 'Cósmico', 'Arcano',
] as const;

export const RADIANCIA_FRATURAS = [
  'Nocaute',
  'Costela Partida',
  'Nervo Queimado',
  'Memória Rasgada',
  'Vetor Trincado',
  'Essência Rachada',
  'Corpo Partido',
  'Fratura Dupla',
  'Morrendo',
  'Morrendo e Ferido',
  'À Beira',
  'Morte',
] as const;

export const PHANTOM_ORIGINS = [
  { name: 'Corp', basePV: 11, baseRAM: 3, eddies: 400, abilityName: 'Memória Corporativa' },
  { name: 'Nômade', basePV: 14, baseRAM: 2, eddies: 100, abilityName: 'Nascido na Estrada' },
  { name: 'Gangster', basePV: 15, baseRAM: 1, eddies: 150, abilityName: 'Território' },
  { name: 'Gambé', basePV: 14, baseRAM: 2, eddies: 250, abilityName: 'Olho de Tira' },
  { name: 'Mídia', basePV: 10, baseRAM: 3, eddies: 300, abilityName: 'Seguidores' },
  { name: 'Veterano', basePV: 16, baseRAM: 1, eddies: 200, abilityName: 'Instinto de Guerra' },
  { name: 'Sucateiro', basePV: 13, baseRAM: 2, eddies: 50, abilityName: 'Olho para Sucata' },
] as const;

export const EIDOS_FAMILIES = [
  ['Bernard', 'Sangue'], ['Arganzo', 'Espaço'], ['Ashcombe', 'Vapor'], ['Kessler', 'Tóxico'],
  ['Virtanen', 'Estase'], ['Valdés', 'Aço'], ['Hartley', 'Abismo'], ['Wiradinata', 'Magma'],
  ['Lin', 'Cristal'], ['Baek', 'Plasma'], ['Malhotra', 'Miragem'], ['Zhao', 'Magnetismo'],
  ['Al-Qasimi', 'Areia'], ['Adebayo', 'Argila'], ['Mensah', 'Glitter'], ['Kamau', 'Hormônio'],
  ['Van der Merwe', 'Osso'], ['Lachance', 'Neve'], ['Calloway', 'Ozônio'], ['Albuquerque', 'Flora'],
  ['Etcheverry', 'Plankton'], ['Garza', 'Ferrugem'], ['Pigoro', 'Gravidade'], ['Kowalczyk', 'Vácuo'],
  ['Haugen', 'Aurora'], ['Tan', 'Neural'], ['Demir', 'Silício'], ['Trần', 'Vírus'],
  ['Diop', 'Nuvem'], ['Errázuriz', 'Imã'], ['Tachibana', 'Purificação'], ['Whitmore', 'Urânio'],
  ['Orlova', 'Etanol'], ['Tesfaye', 'Planta'], ['von Steinach', 'Densidade'], ['Bellamy', 'Atmosfera'],
  ['Shen', 'Proporção'], ['Mansour', 'Sorte'], ['Restrepo', 'Natureza'], ['Iyer', 'Matéria'],
  ['Ventura', 'Física'],
] as const;

export const EIDOS_INSTITUTES = ['Kepler', 'Lomonosov', 'Zhang Heng', 'Paracelso', 'Tesla', 'Hipátia', 'Florey'] as const;

export const PORTADORES_ORIGINS = [
  { name: 'A Alma de Palco', basePV: 12, money: 70, income: 20, skills: { 'Atuação': 1, 'Cultura': 1 }, abilityName: 'Ensaio Geral' },
  { name: 'A Bolsista', basePV: 14, money: 50, income: 15, skills: { 'Ciências': 1, 'Investigação': 1 }, abilityName: 'Noites em Claro' },
  { name: 'A Cria do Bairro', basePV: 14, money: 50, income: 15, skills: { 'Luta': 1, 'Percepção': 1 }, abilityName: 'Pé no Chão' },
  { name: 'O Filho do Balcão', basePV: 12, money: 70, income: 20, skills: { 'Diplomacia': 1, 'Manha': 1 }, abilityName: 'Marmita de Casa' },
  { name: 'O Herdeiro', basePV: 8, money: 180, income: 50, skills: { 'Política': 1, 'Diplomacia': 1 }, abilityName: 'Investimento' },
  { name: 'O Prodígio Digital', basePV: 10, money: 100, income: 30, skills: { 'Computação': 1, 'Engenharia': 1 }, abilityName: 'Simulação' },
  { name: 'A Promessa do Esporte', basePV: 10, money: 100, income: 30, skills: { 'Atletismo': 1, 'Fortitude': 1 }, abilityName: 'Condicionamento' },
  { name: 'O Recém-Chegado', basePV: 12, money: 70, income: 20, skills: { 'Furtividade': 1, 'Enganação': 1 }, abilityName: 'Adaptação' },
] as const;

export const FOUR_ELEMENTS_ORIGINS = [
  'Soldado', 'Guru Espiritual', 'Pesquisador', 'Inventor', 'Cidadão', 'Nômade', 'Herói',
];

export const INFAMES_ORIGINS = [
  'Baixa-Fornalha', 'Mercado Central', 'Alto Cristal', 'Distrito dos Sinais',
  'Portos Baixos', 'Colina dos Arquivos', 'Viela das Máscaras',
];

export const INFAMES_SPECIALIZATIONS = [
  'Lutador', 'Atirador', 'Infiltrador', 'Técnico', 'Médico', 'Negociador', 'Conduíte', 'Piloto',
];

export const AD_ASTRA_SPECIALIZATIONS = [
  'Lutador', 'Atirador', 'Infiltrador', 'Duelista', 'Baluarte', 'Rastreador',
  'Demolidor', 'Estrategista', 'Técnico', 'Ciborgue', 'Sintonizado',
];

export const AD_ASTRA_OFFICES = [
  'Piloto', 'Engenheiro de Bordo', 'Médico', 'Artilheiro', 'Navegador',
  'Operador de Sensores e Comunicações', 'Cientista', 'Diplomata', 'Intendente',
  'Especialista em Sistemas',
];

export const AD_ASTRA_SPECIES = [
  'Humanos', 'Oráculos', 'Arcanistas', 'Fractais', 'Florais', 'DemiDeuses',
  'Florescidos', 'Fadas', 'Dracomantes', 'Caçadores de Dragão', 'Draconianos',
  'Cromatídeos', 'Poetas', 'Mecânicos', 'Simbióticos', 'Paladinos', 'Lunari',
  'Solari', 'Ascendidos', 'Bonecas', 'Demônios Urbanos', "Ax'Saalam", 'Avian',
  'Eletro', 'Guelreans', 'Pulsar', 'Umbral', 'Slime', 'Corai',
];

export const INITIAL_CHARACTER: CharacterSheet = {
  id: '1',
  name: 'Novo Herói',
  title: 'Aventureiro Iniciante',
  level: 1,
  supplement: 'modulo-basico',
  kind: 'personagem',
  attributes: {
    forca: 0,
    destreza: 0,
    vigor: 0,
    intelecto: 0,
    expressao: 0,
    carisma: 0,
  },
  stats: {
    pv: { current: 100, max: 100 },
    pm: { current: 100, max: 100 },
  },
  skills: [], // Calculated dynamically in App
  inventory: [],
  abilities: [],
  notes: '',
  origin: '',
  specializations: {},
  trainingPointsAdjustment: 0,
  pvAdjustment: 0,
  pmAdjustment: 0,
  soulTestsUsed: 0,
  soulTestsAdjustment: 0,
  soulTestsState: {},
  soulTestStarActive: false,
  domains: {},
  elements: {},
  skillTraining: {},
  unlockedSkills: [],
  defenseAdjustment: 0,
  pvReduced: false,
  pmReduced: false,
  quickNote: {
    label: 'Anotação Rápida',
    content: 'Prosperidade de Rúvia',
  },
};

export const SPECIALIZATIONS_LIST = [
  'Lutador', 'Cozinheiro', 'Músico', 'Joalheiro', 'Dançarino', 
  'Artesão', 'Pintor', 'Alfaiate', 'Yogi', 'Escritor', 'Ferreiro'
];

export const DOMAINS_LIST = ['Invocação', 'Manipulação', 'Emanação', 'Transformação'];

export const ELEMENTS_LIST = [
  'Fogo', 'Água', 'Ar', 'Terra', 'Gelo', 'Metal', 
  'Eletricidade', 'Madeira', 'Luz', 'Trevas', 'Vida', 'Morte', 'Espírito'
];
