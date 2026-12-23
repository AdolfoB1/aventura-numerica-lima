export type Grade = 1 | 2 | 3 | 4 | 5 | 6;

export type Language = 'es' | 'en';

export interface BilingualText {
  es: string;
  en: string;
}

/**
 * Las 4 competencias oficiales del área de Matemática (CNEB - MINEDU Perú,
 * R.M. N.° 281-2016-MINEDU / Programa Curricular de Primaria R.M. N.° 649-2016-MINEDU),
 * mapeadas conceptualmente a las 4 categorías de contenido de PISA (OCDE; referencia
 * conceptual, ya que PISA evalúa población de 15 años):
 * - cantidad    <-> Quantity (Cantidad)
 * - regularidad <-> Change and Relationships (Cambio y Relaciones)
 * - forma       <-> Space and Shape (Espacio y Forma)
 * - datos       <-> Uncertainty and Data (Incertidumbre y Datos)
 */
export type MineduCompetency = 'cantidad' | 'regularidad' | 'forma' | 'datos';

/**
 * 4 ejes estructurales de capacidad por competencia del CNEB (MINEDU Perú).
 * Nota: En el Programa Curricular oficial de Primaria, cada competencia tiene
 * denominaciones específicas para sus 4 capacidades (ver COMPETENCY_CAPACITY_LABELS
 * en src/i18n/translations.ts):
 * - traduce:     Traduce / Modela / Representa
 * - comunica:    Comunica su comprensión
 * - estrategias: Usa estrategias y procedimientos
 * - argumenta:   Argumenta afirmaciones / Sustenta conclusiones
 */
export type MineduCapacity =
  | 'traduce'
  | 'comunica'
  | 'estrategias'
  | 'argumenta';

/**
 * 4 ejes de dificultad frecuentes reportados en informes pedagógicos de la UMC / ENLA (MINEDU).
 * Los umbrales de alerta usados en el panel son heurísticas internas del piloto.
 */
export type UmcFocusArea =
  | 'valor_posicional' // Ceros intermedios y lectura/escritura posicional
  | 'canje' // Agrupación/desagrupación en sumas y restas ("llevar" y "prestar")
  | 'paev' // Problemas Aritméticos Elementales Verbales (evitar traducción literal)
  | 'fracciones_decimales'; // Sesgo de naturales en fracciones y valor decimal

export type ZoneId =
  | 'bodega'
  | 'parque'
  | 'cocina'
  | 'metropolitano'
  | 'arenales'
  | 'jockey'
  | 'larcomar'
  | 'pentagonito'
  | 'elpolo'
  | 'inverso'
  | 'funjungle'
  | 'eureka';

export type EngineType =
  | 'base10'
  | 'paev'
  | 'bodega'
  | 'fractions_mental'
  | 'matific_lab'
  | 'geometry_lab'
  | 'data_lab';

export type InteractionKind =
  | 'drag_drop'
  | 'balance'
  | 'number_line'
  | 'sort_buckets'
  | 'grid_build'
  | 'keypad'
  | 'choice';

export type PaevCategory =
  | 'cambio'
  | 'combinacion'
  | 'comparacion'
  | 'igualacion'
  | 'multiplicativo';

export type CompanionId = 'nikki' | 'mini' | 'penguin' | 'fox' | 'llama' | 'bear';

export type CompanionPointsMap = Record<CompanionId, number>;

export type AccessoryId =
  | 'none'
  | 'chullo'
  | 'sunglasses'
  | 'cape'
  | 'crown'
  | 'scarf'
  | 'backpack'
  | 'elf_hat'
  | 'escarapela'
  | 'poncho'
  | 'laurel'
  | 'star_glasses'
  | 'grad_cap';

export interface BaseChallenge {
  id: string;
  grade: Grade;
  zoneId: ZoneId;
  engine: EngineType;
  interaction?: InteractionKind;
  difficulty: 1 | 2 | 3;
  competency?: MineduCompetency; // Default 'cantidad' for backward compatibility
  capacity: MineduCapacity;
  umcFocus: UmcFocusArea;
  mineduCode: string; // Código interno del piloto (ej. "C3-2G-VP"); no es un código oficial del MINEDU
  prompt: BilingualText;
  hint1: BilingualText; // Nivel 1: pista conceptual
  hint2: BilingualText; // Nivel 2: apoyo visual/estratégico
  explanation: BilingualText; // Retroalimentación positiva al resolver
  elfNote?: BilingualText; // Nota festiva temporal (Elf on the Shelf, hasta 24 dic)
}

export interface Base10Challenge extends BaseChallenge {
  engine: 'base10';
  mode: 'build' | 'regroup_add' | 'regroup_sub' | 'decompose_cards';
  targetNumber: number; // Respuesta final esperada
  operandA?: number;
  operandB?: number;
  maxPlace: 'D' | 'C' | 'UM';
  highlightsZeroPlaceholder?: boolean;
  // For decompose_cards: drag place-value cards into UM/C/D/U slots
  cardPool?: number[];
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

export type PaevOperator = '+' | '−' | '×' | '÷';

export interface PaevEquationSpec {
  left: number;
  operator: PaevOperator;
  right: number;
  commutative?: boolean;
  numberChoices: number[];
  operatorChoices: PaevOperator[];
}

export interface PaevBarSlotSpec {
  slotId: string;
  label: BilingualText;
  expectedValue: string;
  color: 'slate' | 'sky' | 'amber' | 'emerald' | 'rose';
  isTop?: boolean;
}

export interface PaevChallenge extends BaseChallenge {
  engine: 'paev';
  paevCategory: PaevCategory;
  interactionMode?: 'bar_builder' | 'equation_builder' | 'keypad' | 'choice';
  story: BilingualText;
  question: BilingualText;
  barModel: PaevBarModel;
  correctAnswer: number;
  unit: BilingualText;
  options: number[];
  operationLabel: string; // e.g. "34 + 18 = 52"
  equationSpec?: PaevEquationSpec;
  barSlots?: PaevBarSlotSpec[];
  barTokens?: string[];
}

export interface BodegaCatalogItem {
  id: string;
  emoji: string;
  name: BilingualText;
  priceCents: number;
}

export interface BodegaChallenge extends BaseChallenge {
  engine: 'bodega';
  mode: 'pay_exact' | 'give_change' | 'price_sort' | 'cart_budget';
  itemEmoji: string;
  itemName: BilingualText;
  priceCents: number; // Always integer cents (e.g., 1250 = S/ 12.50)
  paidCents?: number; // For give_change mode
  targetCents: number; // Exact amount user must build on tray or cart
  allowCents: boolean; // True for 5th grade (and gentle 0.50 in 4th)
  // For price_sort (drag products into ascending order) and cart_budget (drag items matching targetCents)
  catalogItems?: BodegaCatalogItem[];
  expectedOrderIds?: string[];
  requiredItemCount?: number;
}

export interface FractionVisualItem {
  numerator: number;
  denominator: number;
  label?: string;
}

export interface FractionMentalChallenge extends BaseChallenge {
  engine: 'fractions_mental';
  submode:
    | 'fraction_build'
    | 'fraction_compare'
    | 'mental_array'
    | 'mental_choice'
    | 'array_builder'
    | 'equal_sharing';
  // For fraction_build (drag slices or tap to shade target numerator / denominator)
  targetFraction?: FractionVisualItem;
  // Optional pre-shaded starting slices (e.g. homogeneous fraction addition 2/8 + 3/8)
  initialShaded?: number;
  // For fraction_compare (drag >, =, < onto visual fraction scale)
  compareLeft?: FractionVisualItem;
  compareRight?: FractionVisualItem;
  compareAnswer?: 'left' | 'right' | 'equal';
  // For mental_array & array_builder (2nd/3rd grade visual multiplication/double/half)
  arrayRows?: number;
  arrayCols?: number;
  arrayEmoji?: string;
  gridMaxRows?: number;
  gridMaxCols?: number;
  // For equal_sharing (drag items equally into N containers)
  sharingTotal?: number;
  sharingGroups?: number;
  sharingEmoji?: string;
  sharingGroupLabel?: BilingualText;
  // For mental_choice (multiples, divisors, decomposition, quick calculation)
  equationDisplay?: string;
  numericAnswer?: number;
  numericOptions?: number[];
  textOptions?: BilingualText[];
  correctOptionIndex?: number;
}

export interface BalanceWeightChip {
  id: string;
  label: string;
  value: number; // numeric weight (can be integer, cents, or scaled fraction units)
}

export interface BucketSortItem {
  id: string;
  label: string;
  bucket: 'left' | 'right';
}

export interface MatificLabChallenge extends BaseChallenge {
  engine: 'matific_lab';
  submode: 'number_line' | 'balance_scale' | 'bucket_sort' | 'pattern_sequence';
  // 1) Number line (whole numbers with jumps, or fractions/decimals)
  lineMin?: number;
  lineMax?: number;
  lineStep?: number; // tick step
  lineStart?: number; // starting position of marker
  lineTarget?: number; // exact value to land on
  lineFormat?: 'integer' | 'fraction' | 'decimal';
  lineDenominator?: number; // used when lineFormat === 'fraction' (min/max/step/target are numerator ticks)
  lineJumpButtons?: number[]; // e.g. [+10, +1, -1] for Metropolitano bus jumps
  lineMarkerEmoji?: string;
  // 2) Balance scale (animated tilt scale where user drags weights onto right pan)
  balanceLeftLabel?: string;
  balanceTargetValue?: number;
  balanceUnit?: BilingualText;
  balanceFormat?: 'integer' | 'soles' | 'fraction';
  balanceDenominator?: number;
  balanceWeights?: BalanceWeightChip[];
  // 3) Bucket sort (drag 4–6 chips into left/right buckets)
  leftBucketTitle?: BilingualText;
  rightBucketTitle?: BilingualText;
  leftBucketEmoji?: string;
  rightBucketEmoji?: string;
  sortItems?: BucketSortItem[];
  // 4) Pattern sequence / pre-algebraic regularity
  patternItems?: string[]; // Sequence tokens where "?" marks the missing term
  patternAnswer?: string;
  patternOptions?: string[];
  patternVisualKind?: 'emoji' | 'number' | 'equation';
}

export interface GeometryLabChallenge extends BaseChallenge {
  engine: 'geometry_lab';
  submode: 'shape_identify' | 'grid_measure' | 'angle_classify' | 'coordinate_point';
  // 1) Shape identify (2D/3D figures, sides, vertices, symmetry)
  shapeSvgKind?:
    | 'triangle'
    | 'square'
    | 'rectangle'
    | 'pentagon'
    | 'hexagon'
    | 'circle'
    | 'cube'
    | 'cylinder'
    | 'sphere'
    | 'cone'
    | 'right_triangle';
  shapeDimensions?: { width?: number; height?: number; base?: number; unit?: string };
  // 2) Grid measure (perimeter or area on interactive grid)
  gridWidth?: number;
  gridHeight?: number;
  rectWidth?: number;
  rectHeight?: number;
  gridMeasureMode?: 'perimeter' | 'area' | 'triangle_area';
  // 3) Angle classify or triangle angle sum
  angleDegrees?: number;
  triangleAngles?: [number, number]; // third angle is unknown
  // 4) Coordinate point on 1st quadrant (x, y)
  coordMax?: number;
  coordTarget?: { x: number; y: number; emoji?: string };
  coordInteractive?: boolean; // true = click point on grid, false = choose coordinates
  // Answer options (text or numeric)
  options?: BilingualText[];
  correctOptionIndex?: number;
  numericAnswer?: number;
  numericOptions?: number[];
  answerUnit?: BilingualText;
}

export interface DataChartBar {
  label: BilingualText;
  value: number;
  emoji?: string;
  color: string;
}

export interface SpinnerSector {
  label: BilingualText;
  color: string;
  weight: number; // relative slices
}

export interface DataLabChallenge extends BaseChallenge {
  engine: 'data_lab';
  submode: 'pictogram' | 'bar_chart' | 'line_chart' | 'probability_spinner';
  chartTitle: BilingualText;
  yAxisLabel?: BilingualText;
  pictogramUnit?: number; // e.g., each icon = 1, 2, or 5 items
  bars?: DataChartBar[];
  spinnerSectors?: SpinnerSector[];
  // Answer options (text or numeric)
  options?: BilingualText[];
  correctOptionIndex?: number;
  numericAnswer?: number;
  numericOptions?: number[];
  answerUnit?: BilingualText;
}

export type MathChallenge =
  | Base10Challenge
  | PaevChallenge
  | BodegaChallenge
  | FractionMentalChallenge
  | MatificLabChallenge
  | GeometryLabChallenge
  | DataLabChallenge;

export interface AttemptRecord {
  id: string;
  timestamp: string;
  grade: Grade;
  zoneId: ZoneId;
  engine: EngineType;
  language: Language;
  competency?: MineduCompetency; // Default 'cantidad' for legacy records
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
  elfFindsTotal?: number;
  elfFindsToday?: number;
  lastElfFoundDate?: string | null;
  weeklyMissionGoal?: number; // Meta semanal configurable de misiones (1..14); por defecto según ciclo CNEB
  createdAt: string;
}

export interface ZoneDefinition {
  id: ZoneId;
  engine: EngineType;
  competency: MineduCompetency;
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
  seasonal?: 'elf';
}

export interface BadgeDefinition {
  id: string;
  emoji: string;
  title: BilingualText;
  description: BilingualText;
  conditionText: BilingualText;
  seasonal?: 'elf';
}
