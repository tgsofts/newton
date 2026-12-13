/**
 * renderer.js
 * Renders step-by-step lines and compiles LaTeX ($...$ and $$...$$) directly via KaTeX.
 */

function renderInlineLatex(htmlLine) {
  if (!window.katex) return htmlLine;
  return htmlLine.replace(/\$([^$\n]+?)\$/g, (_, tex) => {
    try {
      return window.katex.renderToString(tex.trim(), { displayMode: false, throwOnError: false });
    } catch {
      return tex;
    }
  });
}

function renderDisplayLatex(tex) {
  if (!window.katex) return `$$${tex}$$`;
  try {
    return window.katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false });
  } catch {
    return tex;
  }
}

function formatContent(text) {
  // 1. המרת תגיות <br> לירידות שורה
  let cleaned = text.replace(/<br\s*\/?>/gi, '\n');

  // 2. שמירת משוואות מרכזיות $$...$$ בצד כדי ששום תיקון טקסט (כמו סימן מינוס) לא ישבור אותן
  const displayBlocks = [];
  cleaned = cleaned.replace(/\$\$([\s\S]*?)\$\$/g, (_, tex) => {
    const idx = displayBlocks.length;
    displayBlocks.push(tex);
    return `\n@@DISPLAY_EQ_${idx}@@\n`;
  });

  // 3. ניקוי תווי HTML בטקסט הרגיל בלבד
  let escaped = cleaned
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // 4. ירידות שורה אחרי נקודה שסוגרת משפט ולפני תבליטים (רק בטקסט, לא בתוך נוסחאות)
  escaped = escaped
    .replace(/([a-zA-Z0-9א-ת}$\)])\.\s+(?=[א-תA-Z$*•\-])/g, '$1.\n')
    .replace(/(?:^|\n|\s)([*•])\s+/g, '\n• ')
    .replace(/(?:^|\n)-\s+/g, '\n• ')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  // 5. בניית השורות והחזרת המשוואות המרכזיות שלמות
  return escaped
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const eqMatch = line.match(/^@@DISPLAY_EQ_(\d+)@@$/);
      if (eqMatch) {
        const tex = displayBlocks[Number(eqMatch[1])];
        return `<div class="step-equation">${renderDisplayLatex(tex)}</div>`;
      }
      return `<p class="step-line">${renderInlineLatex(line)}</p>`;
    })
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
