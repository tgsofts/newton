/**
 * imageHandler.js
 * Handles click upload, drag-and-drop, Ctrl+V paste, and image preview.
 */

export function setupImageHandler({ onImageReady, onImageCleared, onInvalidFile }) {
  const dropZone = document.getElementById('dropZone');
  const imageInput = document.getElementById('imageInput');
  const uploadPlaceholder = document.getElementById('uploadPlaceholder');
  const previewContainer = document.getElementById('previewContainer');
  const imagePreview = document.getElementById('imagePreview');
  const clearImageBtn = document.getElementById('clearImageBtn');

  function processFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      onInvalidFile();
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      imagePreview.src = dataUrl;
      uploadPlaceholder.classList.add('hidden');
      previewContainer.classList.remove('hidden');

      onImageReady({
        base64Data: dataUrl.split(',')[1],
        mimeType: file.type
      });
    };
    reader.readAsDataURL(file);
  }

  dropZone.addEventListener('click', (e) => {
    if (e.target !== clearImageBtn) imageInput.click();
  });

  imageInput.addEventListener('change', (e) => {
    if (e.target.files?.[0]) processFile(e.target.files[0]);
  });

  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
  });

  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));

  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    if (e.dataTransfer.files?.[0]) processFile(e.dataTransfer.files[0]);
  });

  window.addEventListener('paste', (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        processFile(item.getAsFile());
        break;
      }
    }
  });

  clearImageBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    imageInput.value = '';
    previewContainer.classList.add('hidden');
    uploadPlaceholder.classList.remove('hidden');
    onImageCleared();
  });
}
