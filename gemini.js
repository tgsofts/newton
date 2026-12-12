/**
 * gemini.js
 * Communicates with the Google Gemini Vision API and enforces a clean
 * 4-step structured JSON solution in either Hebrew or English.
 */

function getSystemPrompt(lang) {
  if (lang === 'en') {
    return `
You are an expert high school physics teacher specializing in 5-unit (AP / Bagrut level) physics.
Your task is to analyze an image of a physics problem (including text, graphs, vectors, and diagrams) and provide a complete, accurate, step-by-step solution in clear English.

Guidelines:
1. Use standard physics notation (e.g., v_0, a, F, E_k, U_g, B, \\varepsilon).
2. Write all formulas and calculations in valid LaTeX: use $...$ for inline math and $$...$$ for centered display equations.
3. Explicitly convert all given values into standard SI units (meters, kilograms, seconds, Coulombs, Tesla, etc.).
4. If the problem has multiple sub-questions (a, b, c...), solve each sub-question clearly in order.
5. Return ONLY valid JSON matching the requested schema.
`;
  }

  return `
אתה מורה מומחה לפיזיקה ברמת 5 יחידות לימוד (תוכנית הלימודים לבגרות בישראל).
המשימה שלך היא לנתח תמונה של שאלה בפיזיקה (כולל טקסט, גרפים, וקטורים ושרטוטים) ולספק פתרון מלא, מדויק וברור שלב-אחר-שלב בעברית.

הנחיות חשובות לכתיבת הפתרון:
1. השתמש בסימונים של דף הנוסחאות הרשמי של משרד החינוך (למשל: v_0, a, F, E_k, U_g, B, \\varepsilon).
2. כתוב את כל הנוסחאות והחישובים בפורמט LaTeX תקני: השתמש ב- $...$ לנוסחה בתוך שורה, וב- $$...$$ למשוואה ממורכזת.
3. הקפד על המרת יחידות ליחידות SI תקניות (מטרים, קילוגרמים, שניות, קולון, טסלה וכו').
4. אם לשאלה יש מספר סעיפים (א', ב', ג'...), פתור כל סעיף בצורה מסודרת וברורה.
5. החזר תשובה בפורמט JSON בלבד התואם לסכמה המבוקשת.
`;
}

export async function solvePhysicsImage({ apiKey, model, base64Data, mimeType, topic, userHint, lang }) {
  const host = ['generativelanguage', 'googleapis', 'com'].join('.');
const endpoint = `https://${host}/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;


  const userText = lang === 'en'
    ? [
        `Requested topic: ${topic}.`,
        userHint ? `Student note: ${userHint}` : '',
        'Analyze the image and solve the problem completely in 4 clear steps.'
      ].filter(Boolean).join('\n')
    : [
        `נושא מבוקש: ${topic}.`,
        userHint ? `הערת התלמיד: ${userHint}` : '',
        'נתח את התמונה ופתור את השאלה במלואה לפי 4 השלבים.'
      ].filter(Boolean).join('\n');

  const payload = {
    systemInstruction: {
      parts: [{ text: getSystemPrompt(lang) }]
    },
    contents: [
      {
        role: 'user',
        parts: [
          { text: userText },
          {
            inlineData: {
              mimeType,
              data: base64Data
            }
          }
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

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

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

