/**
 * i18n.js
 * Bilingual dictionary (Hebrew RTL & English LTR) and language switcher.
 */

export const I18N = {
  he: {
    subtitle: 'פותר פיזיקה 5 יח״ל',
    historyBtn: 'היסטוריה',
    shareFriend: 'שלח לחבר',
    settings: 'הגדרות',
    topicLabel: 'נושא השאלה:',
    topicAuto: 'זיהוי אוטומטי',
    topicMechanics: 'מכניקה',
    topicElectricity: 'חשמל ומגנטיות',
    topicRadiation: 'קרינה וחומר',
    dropTitle: 'גרור לכאן תמונה של שאלה, הדבק (Ctrl+V) או לחץ לבחירה',
    dropSub: 'תומך בצילומי מסך, תמונות מהמחברת ושרטוטים (PNG, JPG, WEBP)',
    hintPlaceholder: "הערה אופציונלית (למשל: 'פתור רק את סעיף ב׳' או 'הזנח חיכוך')...",
    solveBtn: 'פתור שאלה עכשיו',
    loadingText: 'מנתח את השרטוט, מחלץ נתונים ובונה דרך פתרון מלאה...',
    solutionHeading: 'דרך הפתרון המלאה',
    step1Tag: 'שלב 1',
    step1Title: 'נתונים והמרת יחידות (SI)',
    step2Tag: 'שלב 2',
    step2Title: 'עקרונות פיזיקליים ונוסחאות מדף הנוסחאות',
    step3Tag: 'שלב 3',
    step3Title: 'פיתוח אלגברי והצבה שלב-אחר-שלב',
    step4Tag: 'שלב 4',
    step4Title: 'תשובה סופית ובדיקת היגיון',
    step5Tag: 'שלב 5',
    step5Title: 'איך חשבנו על זה, תרשים וטיפים',
    modalTitle: 'הגדרות Gemini API',
    modalDesc: 'כדי לפתור שאלות מתמונות, הזן מפתח חינמי מ-Google AI Studio. המפתח נשמר בדפדפן שלך בלבד.',
    apiKeyLabel: 'מפתח API (Gemini API Key):',
    modelLabel: 'מודל מועדף:',
    saveBtn: 'שמור הגדרות',
    errInvalidFile: 'נא להעלות קובץ תמונה תקין (PNG, JPG, WEBP).',
    errMissingKey: 'יש להזין מפתח Gemini API בהגדרות לפני פתרון שאלה.',
    errPrefix: 'אירעה שגיאה: ',
    whatsappMsg: 'היי! תבדוק את Newton – אפליקציה חינמית שפותרת שאלות בפיזיקה 5 יח״ל מתמונה שלב-אחר-שלב 🚀\n'
  },
  en: {
    subtitle: '5-Unit Physics Solver',
    historyBtn: 'History',
    shareFriend: 'Share with a Friend',
    settings: 'Settings',
    topicLabel: 'Topic:',
    topicAuto: 'Auto-Detect',
    topicMechanics: 'Mechanics',
    topicElectricity: 'Electricity & Magnetism',
    topicRadiation: 'Radiation & Matter',
    dropTitle: 'Drag & drop a question image, paste (Ctrl+V), or click to upload',
    dropSub: 'Supports screenshots, notebook photos, and diagrams (PNG, JPG, WEBP)',
    hintPlaceholder: "Optional note (e.g., 'Solve part b only' or 'Ignore friction')...",
    solveBtn: 'Solve Question Now',
    loadingText: 'Analyzing diagram, extracting values, and building step-by-step solution...',
    solutionHeading: 'Complete Step-by-Step Solution',
    step1Tag: 'Step 1',
    step1Title: 'Given Values & SI Unit Conversion',
    step2Tag: 'Step 2',
    step2Title: 'Physics Principles & Formulas',
    step3Tag: 'Step 3',
    step3Title: 'Step-by-Step Algebraic Derivation',
    step4Tag: 'Step 4',
    step4Title: 'Final Answer & Sanity Check',
    step5Tag: 'Step 5',
    step5Title: 'How We Thought About It, Diagram & Tips',
    modalTitle: 'Gemini API Settings',
    modalDesc: 'To solve physics problems from images, enter a free key from Google AI Studio. Saved locally in your browser.',
    apiKeyLabel: 'Gemini API Key:',
    modelLabel: 'Preferred Model:',
    saveBtn: 'Save Settings',
    errInvalidFile: 'Please upload a valid image file (PNG, JPG, WEBP).',
    errMissingKey: 'Please enter your Gemini API key in Settings before solving.',
    errPrefix: 'Error: ',
    whatsappMsg: 'Hey! Check out Newton – a clean app that solves 5-unit physics questions from a photo step-by-step 🚀\n'
  }
};

export function applyLanguage(lang, langToggleBtn) {
  const isHebrew = lang === 'he';
  document.documentElement.lang = lang;
  document.documentElement.dir = isHebrew ? 'rtl' : 'ltr';
  langToggleBtn.textContent = isHebrew ? '🌐 EN' : '🌐 עברית';

  const dict = I18N[lang];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (dict[key]) el.placeholder = dict[key];
  });
}

export function getTopicName(topicKey, lang) {
  const map = {
    auto: I18N[lang].topicAuto,
    mechanics: I18N[lang].topicMechanics,
    electricity: I18N[lang].topicElectricity,
    radiation: I18N[lang].topicRadiation
  };
  return map[topicKey] || I18N[lang].topicAuto;
}
