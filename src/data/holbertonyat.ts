/**
 * «هولبيرتونيات»: what a new student hears, and what is normal. Words and examples are
 * written for the app; nothing here is a real anecdote. Attendance rules stay in «الزبدة».
 */
export interface HeardWord {
  word: string;
  latin?: string;
  /** An example of how it sounds in the hallway. */
  heard: string;
  meaning: string;
}
export const WORDS: HeardWord[] = [
  {
    word: "التاسك",
    latin: "Task",
    heard: "باقي لي تاسك واحد",
    meaning: "مهمة من المشروع. واللي يقول «باقي واحد» لا تنتظره.",
  },
  {
    word: "الديدلاين",
    latin: "Deadline",
    heard: "الديدلاين اليوم ولا بكرة؟",
    meaning: "آخر موعد للتسليم. تشوفه بعيد، بعيد، بعيد، بكرة.",
  },
  {
    word: "الترمنال",
    latin: "Terminal",
    heard: "لا تخاف، هذا الترمنال بس",
    meaning: "تكتب للجهاز أمر ويرد عليك. شكلك فيه هكر، وأنت بس تفتح مجلد.",
  },
  {
    word: "قيت هب",
    latin: "GitHub",
    heard: "ارفعه على قيت هب",
    meaning: "موقع ينحفظ فيه كودك بكل نسخه. يفكك من ملف اسمه «نهائي 2 الأخير».",
  },
  {
    word: "الكوميت",
    latin: "Commit",
    heard: "وش أكتب بالكوميت؟",
    meaning: "نسخة محفوظة من شغلك، معها وصف. اكتب وصف تفهمه بعد أسبوع، مو «تعديل».",
  },
  {
    word: "بوش",
    latin: "Push",
    heard: "خلصت، بس ما سويت بوش",
    meaning: "ترفع نسختك المحفوظة إلى قيت هب. قبلها، إنجازك ما يشوفه إلا أنت.",
  },
  {
    word: "الريدمي",
    latin: "README",
    heard: "نسيت الريدمي!",
    meaning: "ملف يشرح مشروعك للي يفتحه. وبعد شهر، اللي يفتحه أنت.",
  },
  {
    word: "التشيكر",
    latin: "Checker",
    heard: "التشيكر مو راضي عني",
    meaning: "برنامج يصحح كودك. يقول لك فيه غلط. وينه؟ هذي عليك.",
  },
  {
    word: "المنتور",
    latin: "Mentor",
    heard: "سألت المنتور ورجعت بسؤال ثاني",
    meaning: "يدلك على الطريق، بس ما يحل عنك.",
  },
  {
    word: "بير تو بير",
    latin: "Peer to peer",
    heard: "علقت بالتاسك، نسوي بير تو بير؟",
    meaning: "تجلس مع زميلك لين تحلونها. أو تعلقون سوا، وهذي أونس.",
  },
  {
    word: "السيشن",
    latin: "Session",
    heard: "بتحضر السيشن؟",
    meaning: "جلسة شرح أو نقاش. ما تعرف الموضوع؟ عشان كذا مسوينها.",
  },
  {
    word: "الأوف",
    latin: "Off",
    heard: "بكرة أوفي، محد يسألني عن شي",
    meaning: "يوم ما تداوم فيه. متى يبدأ وكيف تختاره؟ في «الزبدة».",
  },
];

export interface NormalCard {
  text: string;
  normal: boolean;
  why: string;
}
export const CARDS: NormalCard[] = [
  {
    text: "سألت نفس السؤال ثلاث مرات",
    normal: true,
    why: "واسأل الرابعة إذا ما وضحت. وقل «بس أتأكد».",
  },
  {
    text: "أول مرة في حياتك تكتب كود",
    normal: true,
    why: "كل اللي يكتبون كود مروا بهاليوم. ابدأ من الأساسيات، واسأل.",
  },
  {
    text: "معلّق من الصبح وما قلت لأحد",
    normal: false,
    why: "اسأل اللي جنبك. يمكن هو معلّق معك من الصبح، ويحسبك فاهم.",
  },
  {
    text: "عدّلت سطر واحد وطلعت لك عشرة أخطاء",
    normal: true,
    why: "ابدأ من أول خطأ. الباقي غالبًا جايين معه.",
  },
  {
    text: "قفلت رسالة الخطأ بدون ما تقراها",
    normal: false,
    why: "هي الوحيدة اللي تعرف وش صار، وأنت سكّتّها.",
  },
  { text: "جلست ساعتين على غلطة، وطلعت فاصلة", normal: true, why: "المرة الجاية بتلقاها في ساعة." },
  {
    text: "نسخت حل زميلك وما فهمته",
    normal: false,
    why: "إذا سألوك عنه، بتحتاج تنسخ زميلك بعد. خله يشرحه لك، واكتبه بنفسك.",
  },
  { text: "زميلك سابقك بتاسكين", normal: true, why: "حلو، صار عندك أحد تسأله المرة الرابعة." },
  {
    text: "يشتغل عندك، والتشيكر يقول لا",
    normal: true,
    why: "جهازك يجاملك. قارن الناتج بالمطلوب حرف حرف، يمكن فيه مسافة زايدة.",
  },
  {
    text: "قعدت تعدّل، وأثرك فاتح ملف ثاني",
    normal: true,
    why: "الكود ما عاندك. الكود ما يدري عنك.",
  },
  {
    text: "خليت كل التاسكات لآخر ليلة",
    normal: false,
    why: "التشيكر ما يعرف إنك تعبان. ابدأ بواحد اليوم.",
  },
  {
    text: "اشتغل الكود وما تدري ليش",
    normal: true,
    why: "افرح شوي، وبعدها ارجع افهمه قبل يغير رأيه.",
  },
  {
    text: "فهمت شي قبل دفعتك وسكتّ",
    normal: false,
    why: "قل لهم. هم بيفهمون، وأنت بتكتشف وش اللي ما فهمته.",
  },
  {
    text: "فتحت كودك القديم وقلت: من كاتبه؟",
    normal: true,
    why: "أنت. يا إنك تطورت، يا إنك نسيت الريدمي.",
  },
  { text: "تكلم شاشتك بصوت عالي", normal: true, why: "بس إذا ردت عليك، خذ لك بريك." },
];
export const CARDS_END = {
  title: "خلصت البطاقات",
  text: "باقي لك سؤال؟ اسأله، حتى لو للمرة الرابعة.",
};

/** Saud's own notes, in order. Saud has not confirmed this draft yet. */
export const SERB_STORY: readonly string[] = [
  "أول اجتماع كان 3 نوفمبر 2026.",
  "حضره ناس بدون دعوة، ويبون يسجلون.",
  "سألنا 20 شخص وش يبون يتعلمون. أكثر الصباحي يبي يبني نموذج من الصفر، ونص المسائي يبي هندسة الأوامر.",
  "فصار لكل فترة موضوعها.",
  "في 6 ديسمبر استقبلنا الدفعة 8.",
];
/** An invitation under the story, not a sixth fact. */
export const SERB_END = "السطر الجاي فاضي. تعال نكتبه سوا.";

/** «الصومعة» is a study area, not a religious place: draw tables, never a tower or a book. */
export const PLACES = {
  silo: {
    name: "الصومعة",
    text: "طاولات مجتمعة نجلس حولها متقابلين، نذاكر ونحل التاسكات. علقت؟ ارفع راسك، قدامك أحد تسوي معه بير تو بير.",
  },
  rest: { name: "الاستراحة", text: "للعب والسوالف. التاسك ينتظرك برا، وما وراه شي." },
} as const;
export type PlaceId = keyof typeof PLACES;

/** Saud's photos. Logos, QR codes and screens are cropped or blurred, and nobody else is in them. */
export const PHOTOS = [
  {
    id: "posters",
    caption: "مشاريع الدفعة 5",
    line: "اللي مكتوب عليها MISSING إعلان مشروع. محد ضاع.",
  },
  {
    id: "night",
    caption: "طلعت 2 ونص بالليل",
    line: "هذا الوقت اللي ما فيه زحمة في الرياض. تقريبًا.",
  },
  { id: "desk", caption: "الشغل الساعة 2 بالليل", line: "لا تسأل كم باقي. باقي واحد." },
  { id: "food", caption: "يوم الأكل العالمي", line: "هنا تاخذ من صحن غيرك، وما يسمونه نسخ." },
  { id: "cake", caption: "تخرج الدفعة 5", line: "أكل الكيكة: تاسك ما يحتاج شرح." },
] as const;
export type YatPhotoId = (typeof PHOTOS)[number]["id"];

/**
 * One scrap on a sheet that opens another piece, so a joke can be answered somewhere else.
 * Keys and `to` are "word:…", "card:…", "place:…", "photo:…" or "serb"; a test checks that all exist.
 */
export const LINKS: Record<string, { to: string; label: string }> = {
  "word:التاسك": { to: "word:الديدلاين", label: "وإلى متى باقي واحد؟" },
  "word:الديدلاين": { to: "card:خليت كل التاسكات لآخر ليلة", label: "طيب أخليها لآخر ليلة؟" },
  "word:بوش": { to: "word:الكوميت", label: "وكيف أحفظ نسخة؟" },
  "word:التشيكر": { to: "card:يشتغل عندك، والتشيكر يقول لا", label: "بس عندي شغال!" },
  "word:بير تو بير": { to: "place:silo", label: "وين نجلس؟" },
  "place:silo": { to: "place:rest", label: "والسوالف وينها؟" },
  "place:rest": { to: "word:التاسك", label: "وش التاسك اللي ينتظر؟" },
  "card:سألت نفس السؤال ثلاث مرات": { to: "word:المنتور", label: "ومن أسأل الرابعة؟" },
  "card:معلّق من الصبح وما قلت لأحد": { to: "word:بير تو بير", label: "وإذا طلع معلّق بعد؟" },
  "card:نسخت حل زميلك وما فهمته": { to: "photo:food", label: "فيه نسخ مسموح" },
  "card:خليت كل التاسكات لآخر ليلة": { to: "photo:desk", label: "وش شكل آخر ليلة؟" },
  "card:فتحت كودك القديم وقلت: من كاتبه؟": { to: "word:الريدمي", label: "وش الريدمي؟" },
  "card:تكلم شاشتك بصوت عالي": { to: "word:الترمنال", label: "فيه شاشة ترد، وعادي" },
  "photo:desk": { to: "photo:night", label: "وكيف المبنى بهالوقت؟" },
  "photo:food": { to: "card:نسخت حل زميلك وما فهمته", label: "وش النسخ الممنوع؟" },
  serb: { to: "card:فهمت شي قبل دفعتك وسكتّ", label: "طيب أنا وش أضيف؟" },
};
