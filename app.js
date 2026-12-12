/**
 * app.js
 * Main entry point wiring together i18n, image handling, Cloudflare Worker proxy, history, PDF print, and WhatsApp share.
 */

import { solvePhysicsImage } from './gemini.js';
import { I18N, applyLanguage, getTopicName } from './i18n.js';
import { setupImageHandler } from './imageHandler.js';
import { renderSolution } from './renderer.js';
import { getHistory, saveToHistory, clearHistory } from './history.js';

const STORAGE_KEY = 'newton_gemini_key';
const MODEL_KEY = 'newton_gemini_model';
const LANG_KEY = 'newton_lang';

let currentLang = localStorage.getItem(LANG_KEY) || 'he';
let currentImage = null;
let selectedTopicKey = 'auto';
let lastSolution = null;

const solveBtn = document.getElementById('solveBtn');
const userHintInput = document.getElementById('userHint');
const loadingBox = document.getElementById('loadingBox');
const errorBox = document.getElementById('errorBox');
const solutionContainer = document.getElementById('solutionContainer');
const langToggleBtn = document.getElementById('langToggleBtn');
const settingsModal = document.getElementById('settingsModal');
const historyModal = document.getElementById('historyModal');
const historyList = document.getElementById('historyList');
const apiKeyInput = document.getElementById('apiKeyInput');
const modelSelect = document.getElementById('modelSelect');

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove('hidden');
}

function hideError() {
  errorBox.classList.add('hidden');
}

function openWhatsApp(rawText) {
  const waHost = ['api', 'whatsapp', 'com'].join('.');
  window.open(`https://${waHost}/send?text=${encodeURIComponent(rawText)}`, '_blank', 'noopener');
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

// Language toggle & WhatsApp share app
langToggleBtn.addEventListener('click', () => {
  currentLang = currentLang === 'he' ? 'en' : 'he';
  localStorage.setItem(LANG_KEY, currentLang);
  applyLanguage(currentLang, langToggleBtn);
});

document.getElementById('whatsappShareBtn').addEventListener('click', () => {
  openWhatsApp(I18N[currentLang].whatsappMsg + window.location.href);
});

// Print PDF & Share Solution via WhatsApp
document.getElementById('printPdfBtn').addEventListener('click', () => window.print());

document.getElementById('shareSolutionWaBtn').addEventListener('click', () => {
  if (!lastSolution) return;
  const cleanFinal = lastSolution.finalAnswer.replace(/\$/g, '').replace(/\*\*/g, '');
  const msg = `📘 *Newton - פתרון בפיזיקה (${lastSolution.detectedTopic})*\n\n${cleanFinal}\n\nלפתרון מלא שלב-אחר-שלב:\n${window.location.href}`;
  openWhatsApp(msg);
});

// History Modal
function renderHistoryModal() {
  const items = getHistory();
  if (!items.length) {
    historyList.innerHTML = '<p style="color:#676879;text-align:center;padding:16px;">עדיין אין שאלות שמורות בהיסטוריה.</p>';
    return;
  }
  historyList.innerHTML = items.map((item, idx) => `
    <div class="history-item" data-idx="${idx}">
      <span class="history-item-topic">${item.topic}</span>
      <span class="history-item-date">${item.date}</span>
    </div>
  `).join('');
}

document.getElementById('openHistoryBtn').addEventListener('click', () => {
  renderHistoryModal();
  historyModal.classList.remove('hidden');
});
document.getElementById('closeHistoryBtn').addEventListener('click', () => historyModal.classList.add('hidden'));
document.getElementById('clearHistoryBtn').addEventListener('click', () => {
  clearHistory();
  renderHistoryModal();
});

historyList.addEventListener('click', (e) => {
  const row = e.target.closest('.history-item');
  if (!row) return;
  const entry = getHistory()[Number(row.dataset.idx)];
  if (entry) {
    lastSolution = entry.data;
    renderSolution(entry.data, solutionContainer);
    historyModal.classList.add('hidden');
  }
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

// Solve button click (uses Cloudflare Worker automatically if no personal key is set)
solveBtn.addEventListener('click', async () => {
  if (!currentImage) return;

  const apiKey = localStorage.getItem(STORAGE_KEY) || '';
  const model = localStorage.getItem(MODEL_KEY) || 'gemini-3.5-flash-lite';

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
    lastSolution = result;
    saveToHistory(result);
    renderSolution(result, solutionContainer);
  } catch (err) {
    showError(`${I18N[currentLang].errPrefix}${err.message}`);
  } finally {
    loadingBox.classList.add('hidden');
    solveBtn.disabled = false;
  }
});
