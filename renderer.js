/**
 * renderer.js
 * Renders step-by-step lines and compiles LaTeX safely via KaTeX.
 */

function sanitizeMathLine(line) {
  let fixed = line.replace(/\$([^$\n]+?)(?=\s+[א-ת])/g, (match, inner) => {
    if (/[=\\^_{}0-9]/.test(inner)) {
      return `$${inner.trim()}$`;
    }
    return match;
  });

  const singleDollars = (fixed.match(/(?<!\$)\$(?!\$)/g) || []).length;
  if (singleDollars % 2 !== 0) {
    fixed = fixed + '$';
  }

  return fixed;
}

function renderInlineLatex(htmlLine) {
  if (!window.katex) return htmlLine;
  const safeLine = sanitizeMathLine(htmlLine);

  return safeLine.replace(/\$([^$\n]+?)\$/g, (_, tex) => {
    if (/[א-ת]/.test(tex)) {
      return `<span dir="ltr">${tex}</span>`;
    }
    try {
      return window.katex.renderToString(tex.trim(), { displayMode: false, throwOnError: false });
    } catch {
      return tex;
    }
  });
}

function renderDisplayLatex(tex) {
  const cleanTex = tex.trim();
  if (/[א-ת]{2,}/.test(cleanTex) && !cleanTex.includes('\\text{')) {
    return `<p class="step-line">${renderInlineLatex(cleanTex)}</p>`;
  }
  if (!window.katex) return `$$${cleanTex}$$`;
  try {
    return window.katex.renderToString(cleanTex, { displayMode: true, throwOnError: false });
  } catch {
    return cleanTex;
  }
}

function formatContent(text) {
  if (!text) return '';
  // המרת \n מילולי ותגיות HTML בסיסיות מהמודל לירידות שורה אמיתיות
  let cleaned = text
    .replace(/\\n/g, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?(?:b|strong)>/gi, '**');

  const displayBlocks = [];
  cleaned = cleaned.replace(/\$\$([\s\S]*?)\$\$/g, (_, tex) => {
    const idx = displayBlocks.length;
    displayBlocks.push(tex);
    return `\n@@DISPLAY_EQ_${idx}@@\n`;
  });

  let escaped = cleaned
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  escaped = escaped
    .replace(/([a-zA-Z0-9א-ת}$\)])\.\s+(?=[א-תA-Z$*•\-])/g, '$1.\n')
    .replace(/(?:^|\n|\s)([*•])\s+/g, '\n• ')
    .replace(/(?:^|\n)-\s+/g, '\n• ')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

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
