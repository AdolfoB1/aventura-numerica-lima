export type Grade = 2 | 3 | 4 | 5;

export type Language = 'es' | 'en';

export interface BilingualText {
  es: string;
  en: string;
}

/**
 * Las 4 capacidades oficiales de la competencia "Resuelve problemas de cantidad" (CNEB - MINEDU)
 */
export type MineduCapacity =
  | 'traduce' // Traduce cantidades a expresiones numéricas
  | 'comunica' // Comunica su comprensión sobre los números y las operaciones
  | 'estrategias' // Usa estrategias y procedimientos de estimación y cálculo
  | 'argumenta'; // Argumenta afirmaciones sobre relaciones numéricas y las operaciones

/**
 * 4 dificultades críticas identificadas por la UMC / ENLA del MINEDU
 */
export type UmcFocusArea =
  | 'valor_posicional' // Ceros intermedios y lectura/escritura posicional
  | 'canje' // Agrupación/desagrupación en sumas y restas ("llevar" y "prestar")
  | 'paev' // Problemas aritméticos de enunciado verbal (evitar traducción literal)
  | 'fracciones_decimales'; // Sesgo de naturales en fracciones y valor decimal

export type ZoneId =
  | 'bodega'
  | 'parque'
  | 'cocina'
  | 'metropolitano'
  | 'arenales'
  | 'jockey';

export type EngineType = 'base10' | 'paev' | 'bodega' | 'fractions_mental';

export type PaevCategory =
  | 'cambio'
  | 'combinacion'
  | 'comparacion'
  | 'igualacion'
  | 'multiplicativo';

export type CompanionId = 'nikki' | 'penguin' | 'fox' | 'llama' | 'bear';

export type CompanionPointsMap = Record<CompanionId, number>;

export type AccessoryId =
  | 'none'
  | 'chullo'
  | 'sunglasses'
  | 'cape'
  | 'crown'
  | 'scarf'
  | 'backpack';

export interface BaseChallenge {
  id: string;
  grade: Grade;
  zoneId: ZoneId;
  engine: EngineType;
  difficulty: 1 | 2 | 3;
  capacity: MineduCapacity;
  umcFocus: UmcFocusArea;
  mineduCode: string; // e.g., "C3-2G-VP", "C4-4G-FRAC"
  prompt: BilingualText;
  hint1: BilingualText; // Nivel 1: pista conceptual
  hint2: BilingualText; // Nivel 2: apoyo visual/estratégico
  explanation: BilingualText; // Retroalimentación positiva al resolver
}

export interface Base10Challenge extends BaseChallenge {
  engine: 'base10';
  mode: 'build' | 'regroup_add' | 'regroup_sub';
  targetNumber: number; // Respuesta final esperada
  operandA?: number;
  operandB?: number;
  maxPlace: 'D' | 'C' | 'UM';
  highlightsZeroPlaceholder?: boolean;
}

export interface PaevBarModel {
  type: 'part_whole' | 'comparison' | 'equal_groups';
  topLabel: BilingualText;
  topValue: string;
  parts: Array<{
    label: BilingualText;
    value: string;
    isUnknown?: boolean;
    color: 'sky' | 'amber' | 'emerald' | 'rose';
  }>;
}

export interface PaevChallenge extends BaseChallenge {
  engine: 'paev';
  paevCategory: PaevCategory;
  story: BilingualText;
  question: BilingualText;
  barModel: PaevBarModel;
  correctAnswer: number;
  unit: BilingualText;
  options: number[];
  operationLabel: string; // e.g. "34 + 18 = 52"
}

export interface BodegaChallenge extends BaseChallenge {
  engine: 'bodega';
  mode: 'pay_exact' | 'give_change';
  itemEmoji: string;
  itemName: BilingualText;
  priceCents: number; // Always integer cents (e.g., 1250 = S/ 12.50)
  paidCents?: number; // For give_change mode
  targetCents: number; // Exact amount user must build on tray
  allowCents: boolean; // True for 5th grade (and gentle 0.50 in 4th)
}

export interface FractionVisualItem {
  numerator: number;
  denominator: number;
  label?: string;
}

export interface FractionMentalChallenge extends BaseChallenge {
  engine: 'fractions_mental';
  submode: 'fraction_build' | 'fraction_compare' | 'mental_array' | 'mental_choice';
  // For fraction_build (user clicks slices to shade target numerator / denominator)
  targetFraction?: FractionVisualItem;
  // For fraction_compare (choose larger / equivalent fraction visually)
  compareLeft?: FractionVisualItem;
  compareRight?: FractionVisualItem;
  compareAnswer?: 'left' | 'right' | 'equal';
  // For mental_array (2nd/3rd grade visual multiplication/double/half/decomposition)
  arrayRows?: number;
  arrayCols?: number;
  arrayEmoji?: string;
  // For mental_choice (multiples, divisors, decomposition, quick calculation)
  equationDisplay?: string;
  numericAnswer?: number;
  numericOptions?: number[];
  textOptions?: BilingualText[];
  correctOptionIndex?: number;
}

export type MathChallenge =
  | Base10Challenge
  | PaevChallenge
  | BodegaChallenge
  | FractionMentalChallenge;

export interface AttemptRecord {
  id: string;
  timestamp: string;
  grade: Grade;
  zoneId: ZoneId;
  engine: EngineType;
  language: Language;
  capacity: MineduCapacity;
  umcFocus: UmcFocusArea;
  mineduCode: string;
  difficulty: 1 | 2 | 3;
  correctOnFirstTry: boolean;
  attempts: number;
  hintsUsed: number;
  durationMs: number;
  companion?: CompanionId;
}

export interface MissionCompletion {
  zoneId: ZoneId;
  grade: Grade;
  stars: 1 | 2 | 3;
  completedAt: string;
  satisfactionRating?: number; // 1-5 smiley rating for pilot KPI
  language: Language;
}

export interface StudentProfile {
  id: string;
  nickname: string;
  grade: Grade;
  companion: CompanionId;
  companionPoints: CompanionPointsMap;
  accessory: AccessoryId;
  unlockedAccessories: AccessoryId[];
  language: Language;
  intis: number;
  streak: number;
  lastPlayedDate: string | null;
  adaptiveLevel: Record<ZoneId, 1 | 2 | 3>;
  completions: MissionCompletion[];
  attempts: AttemptRecord[];
  badges: string[];
  createdAt: string;
}

export interface ZoneDefinition {
  id: ZoneId;
  engine: EngineType;
  emoji: string;
  title: BilingualText;
  subtitle: BilingualText;
  locationTag: BilingualText;
  gradient: string;
  borderColor: string;
  badgeBg: string;
  gradeTopics: Record<Grade, BilingualText>;
}

export interface ShopItem {
  id: AccessoryId;
  name: BilingualText;
  description: BilingualText;
  price: number;
  emoji: string;
}

export interface BadgeDefinition {
  id: string;
  emoji: string;
  title: BilingualText;
  description: BilingualText;
  conditionText: BilingualText;
}
