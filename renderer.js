/**
 * renderer.js
 * Formats step-by-step lines and centered KaTeX equations for maximum readability.
 */

function formatContent(text) {
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return escaped
    // Ensure display equations $$...$$ always sit on their own lines
    .replace(/\$\$([\s\S]*?)\$\$/g, '\n$$$$$1$$$$\n')
    // Bold markdown
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    // Split every line into its own clean spaced block
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<p class="step-line">${line}</p>`)
    .join('');
}

export function renderSolution(data, solutionContainer) {
  document.getElementById('detectedTopicBadge').textContent = data.detectedTopic;
  document.getElementById('stepGiven').innerHTML = formatContent(data.givenAndUnits);
  document.getElementById('stepFormulas').innerHTML = formatContent(data.principlesAndFormulas);
  document.getElementById('stepDerivation').innerHTML = formatContent(data.stepByStepDerivation);
  document.getElementById('stepFinal').innerHTML = formatContent(data.finalAnswer);

  solutionContainer.classList.remove('hidden');

  if (window.renderMathInElement) {
    window.renderMathInElement(solutionContainer, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false }
      ],
      throwOnError: false
    });
  }

  solutionContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
