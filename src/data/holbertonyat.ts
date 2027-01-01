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
    word: "التشيكر",
    latin: "Checker",
    heard: "التشيكر مو راضي عني",
    meaning: "برنامج يصحح كودك. يقول لك فيه غلط، وما يقول لك وينه.",
  },
  {
    word: "البير",
    latin: "Peer",
    heard: "اسأل البير أول",
    meaning: "زميلك. تسأله قبل المنتور، حتى لو شكله ضايع مثلك.",
  },
  {
    word: "المنتور",
    latin: "Mentor",
    heard: "سألت المنتور ورجعت بسؤال ثاني",
    meaning: "يدلك على الطريق، بس ما يحل عنك.",
  },
  {
    word: "التاسك",
    latin: "Task",
    heard: "باقي لي تاسك واحد",
    meaning: "مهمة من المشروع. واللي يقول «باقي واحد» لا تنتظره.",
  },
  {
    word: "الديدلاين",
    latin: "Deadline",
    heard: "متى الديدلاين؟",
    meaning: "آخر موعد للتسليم. إذا سألت عنه، غالبًا هو قريب.",
  },
  {
    word: "قيت هب",
    latin: "GitHub",
    heard: "ارفعه على قيت هب",
    meaning: "المكان اللي ينحفظ فيه كودك ويشوفه غيرك. يلخبط بالبداية، وبعدين تتعود.",
  },
  {
    word: "بوش",
    latin: "Push",
    heard: "خلصت، بس ما سويت بوش",
    meaning: "ترفع شغلك من جهازك إلى قيت هب. يعني اللي فوق ما خلص.",
  },
  {
    word: "الريدمي",
    latin: "README",
    heard: "نسيت الريدمي!",
    meaning: "ملف يشرح مشروعك للي يفتحه. وبعد شهر، اللي يفتحه أنت.",
  },
  {
    word: "الترمنال",
    latin: "Terminal",
    heard: "افتح الترمنال",
    meaning: "شاشة تكتب فيها أوامر للجهاز. شكلك فيها هكر، وأنت بس تفتح مجلد.",
  },
  {
    word: "المانيوال",
    latin: "Manual QA Review",
    heard: "عندي مانيوال اليوم",
    meaning: "شخص يراجع مشروعك معك، مو التشيكر. جهز نفسك تشرح اللي كتبته.",
  },
  {
    word: "السيشن",
    latin: "Session",
    heard: "بتحضر السيشن؟",
    meaning: "جلسة شرح أو نقاش. ادخل حتى لو ما تعرف الموضوع.",
  },
  {
    word: "الأوف",
    latin: "Off",
    heard: "بكرة أوفي",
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
    why: "واسأل الرابعة إذا ما وضحت.",
  },
  {
    text: "نسخت حل زميلك وما فهمته",
    normal: false,
    why: "خله يشرحه لك، وبعدين اكتبه بنفسك.",
  },
  {
    text: "جلست ساعتين على غلطة، وطلعت فاصلة",
    normal: true,
    why: "المرة الجاية بتلقاها في ساعة.",
  },
  {
    text: "معلّق من الصبح وما قلت لأحد",
    normal: false,
    why: "اسأل اللي جنبك. يمكن هو معلّق في نفس المكان.",
  },
  {
    text: "أول مرة في حياتك تكتب كود",
    normal: true,
    why: "ابدأ من الأساسيات، واسأل عن اللي ما تعرفه.",
  },
  {
    text: "خليت كل التاسكات لآخر ليلة",
    normal: false,
    why: "التشيكر ما يعرف إنك تعبان.",
  },
  {
    text: "زميلك سابقك بتاسكين",
    normal: true,
    why: "حلو، صار عندك أحد تسأله.",
  },
  {
    text: "تكلم شاشتك بصوت عالي",
    normal: true,
    why: "بس إذا ردت عليك، خذ لك بريك.",
  },
  {
    text: "اشتغل الكود وما تدري ليه",
    normal: true,
    why: "افرح شوي، وبعدها ارجع افهمه.",
  },
  {
    text: "فهمت شي قبل دفعتك وسكتّ",
    normal: false,
    why: "اشرحه لهم. بيثبت عندك أكثر.",
  },
];
