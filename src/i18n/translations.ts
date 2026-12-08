import type { BilingualText, Grade, Language, MineduCapacity, UmcFocusArea } from '../types/curriculum';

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
  2: { es: '2.° Grado (7 años)', en: '2nd Grade (Age 7)' },
  3: { es: '3.° Grado (8 años)', en: '3rd Grade (Age 8)' },
  4: { es: '4.° Grado (9 años)', en: '4th Grade (Age 9)' },
  5: { es: '5.° Grado (10 años)', en: '5th Grade (Age 10)' },
};

export const GRADE_SHORT: Record<Grade, BilingualText> = {
  2: { es: '2.° Primaria', en: '2nd Grade' },
  3: { es: '3.° Primaria', en: '3rd Grade' },
  4: { es: '4.° Primaria', en: '4th Grade' },
  5: { es: '5.° Primaria', en: '5th Grade' },
};

export const CAPACITY_LABELS: Record<MineduCapacity, BilingualText> = {
  traduce: {
    es: 'Traduce cantidades a expresiones numéricas',
    en: 'Translates quantities into numerical expressions',
  },
  comunica: {
    es: 'Comunica su comprensión sobre números y operaciones',
    en: 'Communicates understanding of numbers & operations',
  },
  estrategias: {
    es: 'Usa estrategias y procedimientos de cálculo',
    en: 'Uses estimation & calculation strategies',
  },
  argumenta: {
    es: 'Argumenta afirmaciones sobre relaciones numéricas',
    en: 'Justifies numerical relationships & properties',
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
    es: 'Aprende aritmética jugando · Currícula MINEDU (7–10 años)',
    en: 'Learn arithmetic by playing · MINEDU Curriculum (Ages 7–10)',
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
    es: '¿No sabes tu grado? Haz un mini reto de 4 preguntas',
    en: 'Not sure? Take a quick 4-question check',
  },
  placementTitle: {
    es: 'Mini Diagnóstico Rápido',
    en: 'Quick Placement Check',
  },
  placementDesc: {
    es: 'Responde 4 preguntas cortas para recomendarte el mejor nivel.',
    en: 'Answer 4 short questions so we can pick the best grade level for you.',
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
  base10Clear: { es: 'Limpiar', en: 'Clear' },
  // Bodega specific
  bodegaTrayTitle: { es: 'Tu bandeja de Soles (S/)', en: 'Your Soles (S/) tray' },
  bodegaTapToAdd: { es: 'Toca monedas y billetes para agregar:', en: 'Tap coins & bills to add:' },
  bodegaPrice: { es: 'Precio:', en: 'Price:' },
  bodegaPaidWith: { es: 'Cliente paga con:', en: 'Customer pays with:' },
  bodegaClearTray: { es: 'Vaciar bandeja', en: 'Clear tray' },
  // PAEV specific
  paevBarModelTitle: { es: 'Esquema de barras (ayuda visual)', en: 'Bar model (visual guide)' },
  paevShowModel: { es: 'Ver esquema de barras', en: 'Show bar model' },
  paevHideModel: { es: 'Ocultar esquema', en: 'Hide bar model' },
  // Fractions specific
  fractionTapSlices: {
    es: 'Toca las porciones para pintar la fracción:',
    en: 'Tap slices to shade the fraction:',
  },
  fractionShaded: {
    es: 'Pintado:',
    en: 'Shaded:',
  },
  fractionWhichBigger: {
    es: '¿Cuál fracción representa una cantidad mayor (o son equivalentes)?',
    en: 'Which fraction is greater (or are they equivalent)?',
  },
  fractionLeftBigger: { es: 'La izquierda es mayor (>)', en: 'Left is greater (>)' },
  fractionEqual: { es: 'Son equivalentes (=)', en: 'They are equal (=)' },
  fractionRightBigger: { es: 'La derecha es mayor (<)', en: 'Right is greater (<)' },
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
    es: 'Avance por Capacidad MINEDU ("Resuelve problemas de cantidad")',
    en: 'Progress by MINEDU Capacity ("Solves quantity problems")',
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
} as const;
