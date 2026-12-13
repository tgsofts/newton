/**
 * gemini.js
 * Sends physics problems through your Cloudflare Worker proxy (no API key needed for students)
 * or uses a custom user API key if provided in Settings.
 */

function getWorkerUrl() {
  const sub = ['soft-scene-522f', 'tziongvili', 'workers', 'dev'].join('.');
  return `https://${sub}`;
}

function getSystemPrompt(lang) {
  if (lang === 'en') {
    return `
You are an expert high school physics teacher specializing in 5-unit (AP / Bagrut level) physics.
Your goal is to guide the student step by step so the solution is super easy to read and learn from.

Strict formatting rules:
1. Extract ONLY given values that explicitly appear in the image. Never invent or assume missing data from memory.
2. Start every sentence on a NEW line. Never write a dense paragraph.
3. In Step 1 (Given values): list EACH given value on its own separate line starting with "• ".
4. In Step 2 (Principles & Formulas): state each physical principle briefly on one line, and put its formula on the NEXT line centered using $$...$$.
5. In Step 3 & 4: put EVERY algebraic step or equation on its OWN centered line using $$...$$. Use $...$ only for single symbols inside a sentence.
6. Separate sub-questions (Part a, Part b, Part c...) with a clear bold heading using **...** on a new line (never use HTML tags like <b> or <br>).
7. Use standard physics notation (e.g., v_0, a, F, E_k, U_g, B, \\varepsilon) and convert all values to SI units.
8. Return ONLY valid JSON matching the requested schema.
`;
  }

  return `
אתה מורה מומחה לפיזיקה ברמת 5 יחידות לימוד (תוכנית הלימודים לבגרות בישראל).
המטרה שלך היא להוביל את התלמיד יד ביד בצורה הכי ברורה, מרווחת וידידותית לתלמיד.

חוקי עיצוב חובה לפתרון:
1. חלץ בשלב 1 אך ורק נתונים שמופיעים במפורש בתמונה! לעולם אל תוסיף נתונים מזיכרון.
2. רד שורה אחרי כל משפט! לעולם אל תכתוב פסקה ארוכה וצפופה.
3. בשלב 1 (נתונים והמרת יחידות): כתוב כל נתון בשורה נפרדת משלו שמתחילה בתבליט "• ".
4. בשלב 2 (עקרונות ונוסחאות): הסבר בקצרה את העיקרון הפיזיקלי בשורה אחת, וכתוב את הנוסחה עצמה בשורה נפרדת וממורכזת באמצעות $$...$$.
5. בשלב 3 ובשלב 4: כתוב כל משוואה או שלב חישוב אלגברי בשורה נפרדת וממורכזת באמצעות $$...$$. השתמש ב- $...$ רק עבור סימון בודד בתוך משפט (כמו $m_A$ או $v_0$).
6. הפרד כל סעיף (סעיף א', סעיף ב', סעיף ג'...) עם כותרת מודגשת באמצעות **...** בשורה חדשה (אל תשתמש בתגיות HTML כמו <b> או <br>).
7. השתמש בסימונים של דף הנוסחאות הרשמי של משרד החינוך והמר הכל ליחידות SI תקניות.
8. החזר תשובה בפורמט JSON בלבד התואם לסכמה המבוקשת.
`;
}

export async function solvePhysicsImage({ apiKey, model, base64Data, mimeType, topic, userHint, lang }) {
  const userText = lang === 'en'
    ? [
        `Requested topic: ${topic}.`,
        userHint ? `Student note: ${userHint}` : '',
        'Analyze the image and solve the problem completely in 4 clear, student-friendly steps.'
      ].filter(Boolean).join('\n')
    : [
        `נושא מבוקש: ${topic}.`,
        userHint ? `הערת התלמיד: ${userHint}` : '',
        'נתח את התמונה ופתור את השאלה במלואה לפי 4 השלבים בצורה ברורה וקלה להבנה.'
      ].filter(Boolean).join('\n');

  const payload = {
    systemInstruction: { parts: [{ text: getSystemPrompt(lang) }] },
    contents: [
      {
        role: 'user',
        parts: [
          { text: userText },
          { inlineData: { mimeType, data: base64Data } }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          detectedTopic: { type: 'STRING' },
          givenAndUnits: { type: 'STRING' },
          principlesAndFormulas: { type: 'STRING' },
          stepByStepDerivation: { type: 'STRING' },
          finalAnswer: { type: 'STRING' }
        },
        required: [
          'detectedTopic',
          'givenAndUnits',
          'principlesAndFormulas',
          'stepByStepDerivation',
          'finalAnswer'
        ]
      }
    }
  };

  let response;
  if (apiKey) {
    const host = ['generativelanguage', 'googleapis', 'com'].join('.');
    const directUrl = `https://${host}/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    response = await fetch(directUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } else {
    response = await fetch(getWorkerUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, payload })
    });
  }

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    const msg = errData?.error?.message || `API Error (${response.status})`;
    throw new Error(msg);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!rawText) {
    throw new Error(lang === 'en'
      ? 'No valid response received. Please try a clearer image.'
      : 'לא התקבלה תשובה תקינה מהמודל. נסה תמונה ברורה יותר.');
  }

  return JSON.parse(rawText);
}
