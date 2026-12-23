import type {
  BilingualText,
  Grade,
  Language,
  MineduCapacity,
  MineduCompetency,
  UmcFocusArea,
} from '../types/curriculum';

export function pickText(text: BilingualText, lang: Language): string {
  return text[lang];
}

export function formatSoles(cents: number): string {
  const soles = cents / 100;
  if (cents % 100 === 0) {
    return `S/ ${soles}`;
  }
  return `S/ ${soles.toFixed(2)}`;
}

export const GRADE_LABELS: Record<Grade, BilingualText> = {
  1: { es: '1.° Grado (6 años)', en: '1st Grade (Age 6)' },
  2: { es: '2.° Grado (7 años)', en: '2nd Grade (Age 7)' },
  3: { es: '3.° Grado (8 años)', en: '3rd Grade (Age 8)' },
  4: { es: '4.° Grado (9 años)', en: '4th Grade (Age 9)' },
  5: { es: '5.° Grado (10 años)', en: '5th Grade (Age 10)' },
  6: { es: '6.° Grado (11–12 años)', en: '6th Grade (Ages 11–12)' },
};

export const GRADE_SHORT: Record<Grade, BilingualText> = {
  1: { es: '1.° Primaria', en: '1st Grade' },
  2: { es: '2.° Primaria', en: '2nd Grade' },
  3: { es: '3.° Primaria', en: '3rd Grade' },
  4: { es: '4.° Primaria', en: '4th Grade' },
  5: { es: '5.° Primaria', en: '5th Grade' },
  6: { es: '6.° Primaria', en: '6th Grade' },
};

export const COMPETENCY_LABELS: Record<MineduCompetency, BilingualText> = {
  cantidad: {
    es: 'Resuelve problemas de cantidad (Aritmética)',
    en: 'Quantity Problems (Arithmetic)',
  },
  regularidad: {
    es: 'Regularidad, equivalencia y cambio (Pre-álgebra)',
    en: 'Regularity, Equivalence & Change (Pre-Algebra)',
  },
  forma: {
    es: 'Forma, movimiento y localización (Geometría)',
    en: 'Shape, Space & Location (Geometry)',
  },
  datos: {
    es: 'Gestión de datos e incertidumbre (Estadística)',
    en: 'Data Management & Uncertainty (Statistics)',
  },
};

export const COMPETENCY_SHORT: Record<MineduCompetency, BilingualText> = {
  cantidad: { es: 'Cantidad', en: 'Quantity' },
  regularidad: { es: 'Regularidad', en: 'Patterns & Algebra' },
  forma: { es: 'Forma y Medida', en: 'Geometry' },
  datos: { es: 'Datos y Azar', en: 'Data & Chance' },
};

export const COMPETENCY_PISA_LABELS: Record<MineduCompetency, BilingualText> = {
  cantidad: { es: 'PISA · Cantidad', en: 'PISA · Quantity' },
  regularidad: { es: 'PISA · Cambio y Relaciones', en: 'PISA · Change & Relationships' },
  forma: { es: 'PISA · Espacio y Forma', en: 'PISA · Space & Shape' },
  datos: { es: 'PISA · Incertidumbre y Datos', en: 'PISA · Uncertainty & Data' },
};

/**
 * Etiquetas consolidadas de los 4 ejes estructurales de capacidad (cuando se agregan
 * las 4 competencias del CNEB). Para los nombres oficiales exactos por competencia,
 * usar COMPETENCY_CAPACITY_LABELS.
 */
export const CAPACITY_LABELS: Record<MineduCapacity, BilingualText> = {
  traduce: {
    es: 'Traduce, modela o representa situaciones',
    en: 'Translates, models, or represents situations',
  },
  comunica: {
    es: 'Comunica su comprensión matemática',
    en: 'Communicates mathematical understanding',
  },
  estrategias: {
    es: 'Usa estrategias y procedimientos',
    en: 'Uses strategies and procedures',
  },
  argumenta: {
    es: 'Argumenta afirmaciones o sustenta conclusiones',
    en: 'Justifies claims or supports conclusions',
  },
};

/**
 * Denominaciones oficiales exactas de las 4 capacidades por cada competencia
 * según el Programa Curricular de Educación Primaria (MINEDU Perú, R.M. N.° 649-2016-MINEDU).
 */
export const COMPETENCY_CAPACITY_LABELS: Record<
  MineduCompetency,
  Record<MineduCapacity, BilingualText>
> = {
  cantidad: {
    traduce: {
      es: 'Traduce cantidades a expresiones numéricas',
      en: 'Translates quantities into numerical expressions',
    },
    comunica: {
      es: 'Comunica su comprensión sobre los números y las operaciones',
      en: 'Communicates understanding of numbers & operations',
    },
    estrategias: {
      es: 'Usa estrategias y procedimientos de estimación y cálculo',
      en: 'Uses estimation & calculation strategies and procedures',
    },
    argumenta: {
      es: 'Argumenta afirmaciones sobre las relaciones numéricas y las operaciones',
      en: 'Justifies claims about numerical relationships & operations',
    },
  },
  regularidad: {
    traduce: {
      es: 'Traduce datos y condiciones a expresiones algebraicas y gráficas',
      en: 'Translates data & conditions into algebraic and graphical expressions',
    },
    comunica: {
      es: 'Comunica su comprensión sobre las relaciones algebraicas',
      en: 'Communicates understanding of algebraic relationships',
    },
    estrategias: {
      es: 'Usa estrategias y procedimientos para encontrar equivalencias y reglas generales',
      en: 'Uses strategies & procedures to find equivalences and general rules',
    },
    argumenta: {
      es: 'Argumenta afirmaciones sobre relaciones de cambio y equivalencia',
      en: 'Justifies claims about change and equivalence relationships',
    },
  },
  forma: {
    traduce: {
      es: 'Modela objetos con formas geométricas y sus transformaciones',
      en: 'Models objects with geometric shapes and transformations',
    },
    comunica: {
      es: 'Comunica su comprensión sobre las formas y relaciones geométricas',
      en: 'Communicates understanding of geometric shapes & relationships',
    },
    estrategias: {
      es: 'Usa estrategias y procedimientos para orientarse en el espacio',
      en: 'Uses strategies & procedures to orient in space',
    },
    argumenta: {
      es: 'Argumenta afirmaciones sobre relaciones geométricas',
      en: 'Justifies claims about geometric relationships',
    },
  },
  datos: {
    traduce: {
      es: 'Representa datos con gráficos y medidas estadísticas o probabilísticas',
      en: 'Represents data with charts and statistical or probability measures',
    },
    comunica: {
      es: 'Comunica su comprensión de los conceptos estadísticos y probabilísticos',
      en: 'Communicates understanding of statistical & probability concepts',
    },
    estrategias: {
      es: 'Usa estrategias y procedimientos para recopilar y procesar datos',
      en: 'Uses strategies & procedures to collect and process data',
    },
    argumenta: {
      es: 'Sustenta conclusiones o decisiones con base en la información obtenida',
      en: 'Supports conclusions or decisions based on obtained information',
    },
  },
};

export const UMC_LABELS: Record<UmcFocusArea, BilingualText> = {
  valor_posicional: {
    es: 'Valor posicional y ceros intermedios',
    en: 'Place value & zero placeholders',
  },
  canje: {
    es: 'Canje en adición y sustracción',
    en: 'Regrouping in addition & subtraction',
  },
  paev: {
    es: 'Problemas verbales PAEV',
    en: 'Word problems (PAEV structures)',
  },
  fracciones_decimales: {
    es: 'Fracciones, decimales y cálculo',
    en: 'Fractions, decimals & mental math',
  },
};

export const UI_TEXT = {
  appName: {
    es: 'Aventura Numérica Lima',
    en: 'My Math Adventure',
  },
  tagline: {
    es: 'Matemática completa jugando · 4 Competencias CNEB MINEDU (1.°–6.° Primaria)',
    en: 'Full Primary Math by playing · 4 MINEDU CNEB Competencies (Grades 1–6)',
  },
  welcomeTitle: {
    es: '¡Hola, explorador!',
    en: 'Hello, explorer!',
  },
  welcomeSubtitle: {
    es: 'Elige tu perfil o crea uno nuevo para recorrer Lima resolviendo retos.',
    en: 'Pick your profile or create a new one to explore Lima solving math quests.',
  },
  selectProfile: {
    es: '¿Quién va a jugar ahora?',
    en: 'Who is playing now?',
  },
  newExplorer: {
    es: 'Nuevo explorador',
    en: 'New explorer',
  },
  createProfileTitle: {
    es: 'Crea tu perfil de explorador',
    en: 'Create your explorer profile',
  },
  nicknameLabel: {
    es: 'Tu apodo (sin apellidos)',
    en: 'Your nickname (no last name)',
  },
  nicknamePlaceholder: {
    es: 'Ej. Mateo, Sofía, Leo...',
    en: 'e.g. Mateo, Sofia, Leo...',
  },
  privacyNote: {
    es: 'Solo guardamos tu apodo en este dispositivo. Sin cuentas ni datos personales.',
    en: 'We only save your nickname on this device. No accounts or personal data.',
  },
  chooseCompanion: {
    es: 'Elige tu compañero de aventura',
    en: 'Choose your adventure companion',
  },
  companionsButton: {
    es: 'Compañeros',
    en: 'Companions',
  },
  changeCompanion: {
    es: 'Cambiar',
    en: 'Switch',
  },
  companionModalTitle: {
    es: 'Compañeros de Aventura',
    en: 'Adventure Companions',
  },
  companionModalSubtitle: {
    es: 'Cambia de compañero cuando quieras. ¡Cada acierto suma puntos para tu compañero activo!',
    en: 'Switch companions anytime. Every correct answer earns points for your active companion!',
  },
  activeCompanion: {
    es: 'Activo',
    en: 'Active',
  },
  selectCompanion: {
    es: 'Elegir',
    en: 'Choose',
  },
  companionPointsEarned: {
    es: 'Puntos de compañero',
    en: 'Companion points',
  },
  levelShort: {
    es: 'Nv.',
    en: 'Lv.',
  },
  tapToCelebrate: {
    es: '¡Toca a tu compañero para celebrar!',
    en: 'Tap your companion to celebrate!',
  },
  downloadProgress: {
    es: 'Descargar progreso',
    en: 'Download progress',
  },
  loadProgress: {
    es: 'Cargar progreso',
    en: 'Load progress',
  },
  progressDownloaded: {
    es: '¡Progreso del aventurero y su compañero descargado!',
    en: 'Explorer & companion progress downloaded!',
  },
  progressLoaded: {
    es: '¡Progreso cargado correctamente!',
    en: 'Progress loaded successfully!',
  },
  progressLoadError: {
    es: 'El archivo no es un respaldo válido de progreso (.json).',
    en: 'This file is not a valid progress backup (.json).',
  },
  chooseGrade: {
    es: '¿En qué grado estás?',
    en: 'Which grade are you in?',
  },
  startAdventure: {
    es: '¡Empezar aventura!',
    en: 'Start adventure!',
  },
  takePlacement: {
    es: '¿No sabes tu grado? Haz un mini reto de 6 preguntas',
    en: 'Not sure? Take a quick 6-question check',
  },
  placementTitle: {
    es: 'Mini Diagnóstico Rápido',
    en: 'Quick Placement Check',
  },
  placementDesc: {
    es: 'Responde 6 preguntas cortas para recomendarte el mejor nivel.',
    en: 'Answer 6 short questions so we can pick the best grade level for you.',
  },
  placementRecommended: {
    es: 'Grado recomendado:',
    en: 'Recommended grade:',
  },
  cancel: {
    es: 'Cancelar',
    en: 'Cancel',
  },
  backToMap: {
    es: 'Mapa de Lima',
    en: 'Lima Map',
  },
  switchProfile: {
    es: 'Cambiar jugador',
    en: 'Switch player',
  },
  shopButton: {
    es: 'Tienda',
    en: 'Shop',
  },
  badgesButton: {
    es: 'Medallas',
    en: 'Badges',
  },
  adultPanelButton: {
    es: 'Padres / Docentes',
    en: 'Parents / Teachers',
  },
  mapGreeting: {
    es: '¿Qué zona de Lima exploraremos hoy?',
    en: 'Which part of Lima shall we explore today?',
  },
  playMission: {
    es: '¡Jugar misión!',
    en: 'Play quest!',
  },
  starsEarned: {
    es: 'Estrellas',
    en: 'Stars',
  },
  streakDays: {
    es: 'Racha',
    en: 'Streak',
  },
  intisLabel: {
    es: 'Intis',
    en: 'Intis',
  },
  missionProgress: {
    es: 'Reto',
    en: 'Challenge',
  },
  ofLabel: {
    es: 'de',
    en: 'of',
  },
  readAloud: {
    es: 'Escuchar',
    en: 'Read aloud',
  },
  needHint: {
    es: 'Pista',
    en: 'Hint',
  },
  checkAnswer: {
    es: 'Comprobar',
    en: 'Check answer',
  },
  nextChallenge: {
    es: 'Siguiente reto',
    en: 'Next challenge',
  },
  finishMission: {
    es: '¡Ver recompensa!',
    en: 'See reward!',
  },
  correctGreat: {
    es: '¡Excelente trabajo!',
    en: 'Awesome job!',
  },
  tryAgainGentle: {
    es: '¡Casi! Mira esta pista e inténtalo otra vez.',
    en: 'Almost! Check this hint and try again.',
  },
  tryAgainVisual: {
    es: '¡Tú puedes! Usa esta ayuda visual para descubrirlo.',
    en: 'You got this! Use this visual guide to solve it.',
  },
  hintLevel1: {
    es: 'Pista 1',
    en: 'Hint 1',
  },
  hintLevel2: {
    es: 'Ayuda visual',
    en: 'Visual help',
  },
  missionComplete: {
    es: '¡Misión completada!',
    en: 'Quest complete!',
  },
  youEarned: {
    es: 'Ganaste',
    en: 'You earned',
  },
  howDidYouFeel: {
    es: '¿Cómo te sentiste jugando esta misión?',
    en: 'How did you feel playing this quest?',
  },
  thanksRating: {
    es: '¡Gracias por contarnos!',
    en: 'Thanks for telling us!',
  },
  playAgain: {
    es: 'Jugar otra vez',
    en: 'Play again',
  },
  shopTitle: {
    es: 'Tienda de Accesorios',
    en: 'Accessory Shop',
  },
  shopSubtitle: {
    es: 'Usa tus Intis ganados para personalizar a tu compañero.',
    en: 'Spend your earned Intis to customize your companion.',
  },
  equipped: {
    es: 'Equipado',
    en: 'Equipped',
  },
  equip: {
    es: 'Equipar',
    en: 'Equip',
  },
  buy: {
    es: 'Comprar',
    en: 'Buy',
  },
  notEnoughIntis: {
    es: 'Te faltan Intis',
    en: 'Need more Intis',
  },
  badgesTitle: {
    es: 'Álbum de Medallas MINEDU',
    en: 'MINEDU Badge Album',
  },
  lockedBadge: {
    es: 'Por desbloquear',
    en: 'Locked',
  },
  // Base 10 specific
  base10Units: { es: 'Unidades (U)', en: 'Ones (1)' },
  base10Tens: { es: 'Decenas (D)', en: 'Tens (10)' },
  base10Hundreds: { es: 'Centenas (C)', en: 'Hundreds (100)' },
  base10Thousands: { es: 'U. Millar (UM)', en: 'Thousands (1000)' },
  base10YourNumber: { es: 'Número armado:', en: 'Number built:' },
  base10RegroupBtn: { es: 'Canjear 10 U → 1 D', en: 'Regroup 10 Ones → 1 Ten' },
  base10RegroupTensBtn: { es: 'Canjear 10 D → 1 C', en: 'Regroup 10 Tens → 1 Hundred' },
  base10UngroupTenBtn: { es: 'Desagrupar 1 D → 10 U', en: 'Break 1 Ten → 10 Ones' },
  base10DragBlocksHint: {
    es: 'Arrastra bloques a las columnas (o usa + / −):',
    en: 'Drag blocks into columns (or use + / −):',
  },
  base10DragCardsHint: {
    es: 'Arrastra cada tarjeta de valor a su columna posicional:',
    en: 'Drag each value card into its place-value column:',
  },
  base10Clear: { es: 'Limpiar', en: 'Clear' },
  // Bodega specific
  bodegaTrayTitle: { es: 'Tu bandeja de Soles (S/)', en: 'Your Soles (S/) tray' },
  bodegaTapToAdd: {
    es: 'Arrastra (o toca) monedas y billetes a la bandeja:',
    en: 'Drag (or tap) coins & bills onto the tray:',
  },
  bodegaDropHere: {
    es: 'Suelta aquí tus billetes y monedas',
    en: 'Drop your bills and coins here',
  },
  bodegaPrice: { es: 'Precio:', en: 'Price:' },
  bodegaPaidWith: { es: 'Cliente paga con:', en: 'Customer pays with:' },
  bodegaClearTray: { es: 'Vaciar bandeja', en: 'Clear tray' },
  bodegaSortHint: {
    es: 'Arrastra los productos de MENOR a MAYOR precio:',
    en: 'Drag the products from LOWEST to HIGHEST price:',
  },
  bodegaLowest: { es: 'Menor', en: 'Lowest' },
  bodegaHighest: { es: 'Mayor', en: 'Highest' },
  bodegaCartTitle: { es: 'Tu carrito de compras', en: 'Your shopping cart' },
  bodegaCartHint: {
    es: 'Arrastra productos al carrito para igualar el presupuesto exacto:',
    en: 'Drag products into the cart to match the exact budget:',
  },
  bodegaBudgetTarget: { es: 'Meta exacta:', en: 'Exact goal:' },
  // PAEV specific
  paevBarModelTitle: { es: 'Esquema de barras (ayuda visual)', en: 'Bar model (visual guide)' },
  paevShowModel: { es: 'Ver esquema de barras', en: 'Show bar model' },
  paevHideModel: { es: 'Ocultar esquema', en: 'Hide bar model' },
  paevDragBarHint: {
    es: 'Paso 1: Arrastra cada ficha a su barra. Paso 2: Escribe el resultado.',
    en: 'Step 1: Drag each chip into its bar. Step 2: Type the answer.',
  },
  paevDragEquationHint: {
    es: 'Arrastra los números y el signo a la operación, luego escribe el resultado:',
    en: 'Drag the numbers and sign into the equation, then enter the result:',
  },
  paevStep2Answer: {
    es: 'Escribe tu respuesta:',
    en: 'Enter your answer:',
  },
  // Fractions & Mental specific
  fractionTapSlices: {
    es: 'Arrastra porciones al plato (o tócalas) para formar la fracción:',
    en: 'Drag slices onto the plate (or tap them) to build the fraction:',
  },
  fractionDragSliceSource: {
    es: 'Porción lista para arrastrar',
    en: 'Slice ready to drag',
  },
  fractionShaded: {
    es: 'En tu plato:',
    en: 'On your plate:',
  },
  fractionWhichBigger: {
    es: 'Arrastra el signo correcto (>, = o <) al centro de la balanza:',
    en: 'Drag the right symbol (>, =, or <) to the center of the scale:',
  },
  fractionLeftBigger: { es: 'La izquierda es mayor (>)', en: 'Left is greater (>)' },
  fractionEqual: { es: 'Son equivalentes (=)', en: 'They are equal (=)' },
  fractionRightBigger: { es: 'La derecha es mayor (<)', en: 'Right is greater (<)' },
  arrayBuilderHint: {
    es: 'Arrastra o toca en la bandeja para armar las filas y columnas:',
    en: 'Drag or tap on the tray to build the rows and columns:',
  },
  arraySelectedCount: {
    es: 'Armado:',
    en: 'Built:',
  },
  equalSharingHint: {
    es: 'Arrastra cada porción hacia las canastas para repartir en partes iguales:',
    en: 'Drag each piece into the baskets to share equally:',
  },
  equalSharingLeft: {
    es: 'Por repartir:',
    en: 'Left to share:',
  },
  // Matific Lab specific
  numberLineHint: {
    es: 'Arrastra el marcador sobre la recta numérica (o usa los saltos):',
    en: 'Drag the marker along the number line (or use the jumps):',
  },
  numberLinePosition: {
    es: 'Posición actual:',
    en: 'Current position:',
  },
  balanceHint: {
    es: 'Arrastra fichas al platillo derecho hasta equilibrar la balanza:',
    en: 'Drag weights onto the right pan to balance the scale:',
  },
  balanceBalanced: {
    es: '¡Equilibrada!',
    en: 'Balanced!',
  },
  balanceTooLight: {
    es: 'Falta peso',
    en: 'Too light',
  },
  balanceTooHeavy: {
    es: 'Se pasó',
    en: 'Too heavy',
  },
  bucketSortHint: {
    es: 'Arrastra cada ficha hacia la canasta correcta:',
    en: 'Drag each chip into the right bucket:',
  },
  keypadBackspace: { es: 'Borrar', en: 'Delete' },
  keypadClear: { es: 'C', en: 'C' },
  // Interaction badges
  interactionDragDrop: { es: 'Arrastra y suelta', en: 'Drag & Drop' },
  interactionBalance: { es: 'Balanza interactiva', en: 'Interactive Scale' },
  interactionNumberLine: { es: 'Recta numérica', en: 'Number Line' },
  interactionSortBuckets: { es: 'Clasifica en canastas', en: 'Sort into Buckets' },
  interactionGridBuild: { es: 'Construye en cuadrícula', en: 'Grid Builder' },
  interactionKeypad: { es: 'Teclado numérico', en: 'Number Pad' },
  interactionChoice: { es: 'Reto visual', en: 'Visual Quest' },
  // Adult panel
  parentLockTitle: {
    es: 'Acceso para Padres, Docentes o Investigadores',
    en: 'Parent, Teacher & Researcher Access',
  },
  parentLockSubtitle: {
    es: 'Resuelve esta operación para ingresar al panel de métricas del piloto:',
    en: 'Solve this quick check to open the pilot analytics dashboard:',
  },
  unlock: { es: 'Ingresar', en: 'Unlock' },
  wrongLock: { es: 'Respuesta incorrecta, intenta de nuevo.', en: 'Incorrect answer, try again.' },
  dashboardTitle: {
    es: 'Panel de Evaluación del Piloto (MINEDU)',
    en: 'Pilot Evaluation Dashboard (MINEDU)',
  },
  exportCsv: { es: 'Exportar CSV (Excel)', en: 'Export CSV (Excel)' },
  exportJson: { es: 'Exportar JSON', en: 'Export JSON' },
  allStudentsTab: { es: 'Resumen de Aula (Todos)', en: 'Classroom Overview (All)' },
  studentDetailTab: { es: 'Detalle por Estudiante', en: 'Student Detail' },
  totalAttempts: { es: 'Retos resueltos', en: 'Challenges solved' },
  firstTryAccuracy: { es: 'Acierto 1.er intento', en: 'First-try accuracy' },
  avgTime: { es: 'Tiempo promedio', en: 'Average time' },
  avgSatisfaction: { es: 'Satisfacción infantil', en: 'Kid satisfaction' },
  umcAlertsTitle: {
    es: 'Diagnóstico de Brechas UMC / ENLA',
    en: 'UMC / ENLA Gap Diagnostics',
  },
  capacityBreakdownTitle: {
    es: 'Avance por Capacidades CNEB (4 Competencias)',
    en: 'Progress by CNEB Capacities (4 Competencies)',
  },
  noDataYet: {
    es: 'Aún no hay intentos registrados. Completa al menos un reto para ver métricas.',
    en: 'No attempts recorded yet. Complete at least one challenge to see analytics.',
  },
  deleteProfile: { es: 'Eliminar perfil', en: 'Delete profile' },
  confirmDelete: {
    es: '¿Eliminar este perfil y su historial local?',
    en: 'Delete this profile and its local history?',
  },
  // Elf on the Shelf seasonal event (Dec 1 – Dec 24)
  elfBannerTitle: {
    es: 'Especial Elf on the Shelf · Los Duendes Traviesos',
    en: 'Elf on the Shelf Special · The Mischievous Elves',
  },
  elfBannerSubtitle: {
    es: '¡Los 3 Duendes Traviesos andan escondiéndose por Lima hasta el 24 de diciembre! Encuéntralos en el mapa y tócalos para ganar Intis extra.',
    en: 'The 3 Mischievous Elves are taking turns hiding around Lima until Dec 24! Spot them on the map and tap for bonus Intis.',
  },
  elfDaysLeft: {
    es: 'días hasta el 24 dic',
    en: 'days until Dec 24',
  },
  elfOneDayLeft: {
    es: '¡Mañana es 24 de diciembre!',
    en: 'Tomorrow is Dec 24!',
  },
  elfLastDay: {
    es: '¡Último día! Hoy es 24 de diciembre',
    en: 'Last day! Today is Dec 24',
  },
  elfPeekTooltip: {
    es: '¡Toca al Duende Travieso!',
    en: 'Tap the Mischievous Elf!',
  },
  elfFoundDailyCap: {
    es: '¡Los volviste a encontrar! Ya ganaste tus 3 premios diarios, pero siguen jugando a las escondidas.',
    en: 'You spotted them again! You already earned all 3 daily bonuses—keep playing hide-and-seek!',
  },
  elfLimitedBadge: {
    es: 'Hasta 24 dic',
    en: 'Until Dec 24',
  },
  elfWelcomeRibbon: {
    es: '🎄 Especial Elf on the Shelf · Activo hasta el 24 de diciembre',
    en: '🎄 Elf on the Shelf Special · Active until December 24',
  },
} as const;
