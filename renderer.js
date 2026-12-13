/**
 * renderer.js
 * Renders step-by-step lines and compiles LaTeX ($...$ and $$...$$) directly via KaTeX.
 */

function renderLatexInLine(htmlLine) {
  if (!window.katex) return htmlLine;

  // 1. Display equations: $$...$$
  let out = htmlLine.replace(/\$\$([\s\S]*?)\$\$/g, (_, tex) => {
    try {
      return window.katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false });
    } catch {
      return tex;
    }
  });

  // 2. Inline equations: $...$
  out = out.replace(/\$([^$\n]+?)\$/g, (_, tex) => {
    try {
      return window.katex.renderToString(tex.trim(), { displayMode: false, throwOnError: false });
    } catch {
      return tex;
    }
  });

  return out;
}

function formatContent(text) {
  // 1. המרת תגיות <br> מהמודל לירידות שורה אמיתיות לפני ניקוי HTML
  const normalized = text.replace(/<br\s*\/?>/gi, '\n');

  const escaped = normalized
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return escaped
    // 2. משוואות מרכזיות $$...$$ תמיד בשורה נפרדת
    .replace(/\$\$([\s\S]*?)\$\$/g, '\n$$$$$1$$$$\n')
    // 3. ירידת שורה אחרי נקודה שסוגרת משפט או נוסחה (מבלי לשבור מספרים עשרוניים)
    .replace(/([a-zA-Z0-9א-ת}$\)])\.\s+(?=[א-תA-Z$*•\-])/g, '$1.\n')
    // 4. ירידת שורה מסודרת לפני כל תבליט (גם אם הוא צמוד ל-$)
    .replace(/([*•])\s+/g, '\n• ')
    .replace(/(?:^|\s)-\s+/g, '\n• ')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<p class="step-line">${renderLatexInLine(line)}</p>`)
    .join('');
}

export function renderSolution(data, solutionContainer) {
  document.getElementById('detectedTopicBadge').textContent = data.detectedTopic;
  document.getElementById('stepGiven').innerHTML = formatContent(data.givenAndUnits);
  document.getElementById('stepFormulas').innerHTML = formatContent(data.principlesAndFormulas);
  document.getElementById('stepDerivation').innerHTML = formatContent(data.stepByStepDerivation);
  document.getElementById('stepFinal').innerHTML = formatContent(data.finalAnswer);

  solutionContainer.classList.remove('hidden');
  solutionContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
