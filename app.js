/**
 * app.js
 * Main entry point wiring together i18n, image handling, Gemini API, and rendering.
 */

import { solvePhysicsImage } from './gemini.js';
import { I18N, applyLanguage, getTopicName } from './i18n.js';
import { setupImageHandler } from './imageHandler.js';
import { renderSolution } from './renderer.js';

const STORAGE_KEY = 'newton_gemini_key';
const MODEL_KEY = 'newton_gemini_model';
const LANG_KEY = 'newton_lang';

let currentLang = localStorage.getItem(LANG_KEY) || 'he';
let currentImage = null;
let selectedTopicKey = 'auto';

const solveBtn = document.getElementById('solveBtn');
const userHintInput = document.getElementById('userHint');
const loadingBox = document.getElementById('loadingBox');
const errorBox = document.getElementById('errorBox');
const solutionContainer = document.getElementById('solutionContainer');
const langToggleBtn = document.getElementById('langToggleBtn');
const settingsModal = document.getElementById('settingsModal');
const apiKeyInput = document.getElementById('apiKeyInput');
const modelSelect = document.getElementById('modelSelect');

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove('hidden');
}

function hideError() {
  errorBox.classList.add('hidden');
}

// Initialize saved settings & language
apiKeyInput.value = localStorage.getItem(STORAGE_KEY) || '';
modelSelect.value = localStorage.getItem(MODEL_KEY) || 'gemini-3.5-flash-lite';
applyLanguage(currentLang, langToggleBtn);

// Setup image upload / paste
setupImageHandler({
  onImageReady: (imgData) => {
    hideError();
    currentImage = imgData;
    solveBtn.disabled = false;
  },
  onImageCleared: () => {
    currentImage = null;
    solveBtn.disabled = true;
  },
  onInvalidFile: () => showError(I18N[currentLang].errInvalidFile)
});

// Topic selection
document.getElementById('topicPills').addEventListener('click', (e) => {
  const btn = e.target.closest('.pill');
  if (!btn) return;
  document.querySelectorAll('.pill').forEach((p) => p.classList.remove('active'));
  btn.classList.add('active');
  selectedTopicKey = btn.dataset.topicKey;
});

// Language toggle & WhatsApp share
langToggleBtn.addEventListener('click', () => {
  currentLang = currentLang === 'he' ? 'en' : 'he';
  localStorage.setItem(LANG_KEY, currentLang);
  applyLanguage(currentLang, langToggleBtn);
});

document.getElementById('whatsappShareBtn').addEventListener('click', () => {
  const text = encodeURIComponent(I18N[currentLang].whatsappMsg + window.location.href);
  window.open(`https://whatsapp.com{text}`, '_blank', 'noopener');
});

// Settings modal
document.getElementById('openSettingsBtn').addEventListener('click', () => settingsModal.classList.remove('hidden'));
document.getElementById('closeSettingsBtn').addEventListener('click', () => settingsModal.classList.add('hidden'));
document.getElementById('saveSettingsBtn').addEventListener('click', () => {
  localStorage.setItem(STORAGE_KEY, apiKeyInput.value.trim());
  localStorage.setItem(MODEL_KEY, modelSelect.value);
  settingsModal.classList.add('hidden');
  hideError();
});

// Solve button click
solveBtn.addEventListener('click', async () => {
  const apiKey = localStorage.getItem(STORAGE_KEY);
  const model = localStorage.getItem(MODEL_KEY) || 'gemini-3.5-flash-lite';

  if (!apiKey) {
    settingsModal.classList.remove('hidden');
    showError(I18N[currentLang].errMissingKey);
    return;
  }
  if (!currentImage) return;

  hideError();
  solutionContainer.classList.add('hidden');
  loadingBox.classList.remove('hidden');
  solveBtn.disabled = true;

  try {
    const result = await solvePhysicsImage({
      apiKey,
      model,
      base64Data: currentImage.base64Data,
      mimeType: currentImage.mimeType,
      topic: getTopicName(selectedTopicKey, currentLang),
      userHint: userHintInput.value.trim(),
      lang: currentLang
    });
    renderSolution(result, solutionContainer);
  } catch (err) {
    showError(`${I18N[currentLang].errPrefix}${err.message}`);
  } finally {
    loadingBox.classList.add('hidden');
    solveBtn.disabled = false;
  }
});
