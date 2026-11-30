'use strict';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const state = { method: 'vigenere', operation: 'encrypt', lastResult: '', deferredInstallPrompt: null };

const $ = (id) => document.getElementById(id);
const methodButtons = [...document.querySelectorAll('.method-card')];

function normalizeText(value) {
  return String(value ?? '').toUpperCase().replace(/[^A-Z]/g, '');
}
function normalizeKey(value, label = 'Key') {
  const cleaned = normalizeText(value);
  if (!cleaned) throw new Error(`${label} harus mengandung setidaknya satu huruf A–Z.`);
  return cleaned;
}
function requireText(value, label) {
  const cleaned = normalizeText(value);
  if (!cleaned) throw new Error(`${label} harus mengandung setidaknya satu huruf A–Z.`);
  return cleaned;
}
function mod(n, m) { return ((n % m) + m) % m; }

function caesar(text, shift, operation) {
  const cleaned = requireText(text, operation === 'encrypt' ? 'Plaintext' : 'Ciphertext');
  const amount = mod(shift, 26) * (operation === 'encrypt' ? 1 : -1);
  return [...cleaned].map((char) => ALPHABET[mod(char.charCodeAt(0) - 65 + amount, 26)]).join('');
}
function vigenere(text, keyValue, operation) {
  const cleaned = requireText(text, operation === 'encrypt' ? 'Plaintext' : 'Ciphertext');
  const key = normalizeKey(keyValue, 'Key Vigenère');
  return [...cleaned].map((char, index) => {
    const letterValue = char.charCodeAt(0) - 65;
    const keyValue = key.charCodeAt(index % key.length) - 65;
    const result = operation === 'encrypt'
      ? mod(letterValue + keyValue, 26)
      : mod(letterValue - keyValue, 26);
    return ALPHABET[result];
  }).join('');
}
function railPattern(length, rails) {
  const pattern = [];
  let rail = 0;
  let direction = 1;
  for (let i = 0; i < length; i += 1) {
    pattern.push(rail);
    if (rail === 0) direction = 1;
    else if (rail === rails - 1) direction = -1;
    rail += direction;
  }
  return pattern;
}
function railFence(text, railsValue, operation) {
  const cleaned = requireText(text, operation === 'encrypt' ? 'Plaintext' : 'Ciphertext');
  const rails = Number(railsValue);
  if (!Number.isInteger(rails) || rails < 2) throw new Error('Jumlah rail harus berupa bilangan bulat minimal 2.');
  if (rails >= cleaned.length) return cleaned;
  const pattern = railPattern(cleaned.length, rails);
  if (operation === 'encrypt') {
    const rows = Array.from({ length: rails }, () => '');
    [...cleaned].forEach((char, index) => { rows[pattern[index]] += char; });
    return rows.join('');
  }
  const counts = Array(rails).fill(0);
  pattern.forEach((rail) => { counts[rail] += 1; });
  const rows = [];
  let offset = 0;
  for (const count of counts) {
    rows.push([...cleaned.slice(offset, offset + count)]);
    offset += count;
  }
  const positions = Array(rails).fill(0);
  return pattern.map((rail) => rows[rail][positions[rail]++]).join('');
}

function methodName(method = state.method) {
  return ({ caesar: 'Caesar Cipher', vigenere: 'Vigenère Cipher', railfence: 'Rail Fence Cipher' })[method];
}
function updateMethodUI() {
  methodButtons.forEach((button) => {
    const active = button.dataset.method === state.method;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  const keyInput = $('keyInput');
  const keyLabel = $('keyLabel');
  const keyHelp = $('keyHelp');
  const info = $('methodInfo');
  if (state.method === 'caesar') {
    keyLabel.textContent = 'Jumlah pergeseran';
    keyInput.type = 'number'; keyInput.min = '-1000000'; keyInput.max = '1000000'; keyInput.step = '1';
    keyInput.value = keyInput.dataset.caesarValue || '3';
    keyInput.placeholder = 'Contoh: 3';
    keyHelp.textContent = 'Masukkan bilangan bulat. Nilai negatif juga diperbolehkan.';
    info.innerHTML = '<div class="info-icon">i</div><p><strong>Caesar Cipher</strong> menggeser setiap huruf dengan jumlah posisi yang sama. Rumus enkripsi: <code>C = (P + s) mod 26</code>.</p>';
  } else if (state.method === 'vigenere') {
    keyLabel.textContent = 'Kata kunci';
    keyInput.type = 'text'; keyInput.removeAttribute('min'); keyInput.removeAttribute('max'); keyInput.removeAttribute('step');
    keyInput.value = keyInput.dataset.vigenereValue || 'MIKROTIK';
    keyInput.placeholder = 'Contoh: MIKROTIK';
    keyHelp.textContent = 'Gunakan huruf A–Z. Kunci akan diulang mengikuti panjang pesan.';
    info.innerHTML = '<div class="info-icon">i</div><p><strong>Vigenère Cipher</strong> menggeser setiap huruf berdasarkan huruf pada kata kunci. Rumus enkripsi: <code>C = (P + K) mod 26</code>.</p>';
  } else {
    keyLabel.textContent = 'Jumlah rail';
    keyInput.type = 'number'; keyInput.min = '2'; keyInput.max = '1000'; keyInput.step = '1';
    keyInput.value = keyInput.dataset.railfenceValue || '2';
    keyInput.placeholder = 'Contoh: 2';
    keyHelp.textContent = 'Masukkan jumlah baris zig-zag (minimal 2).';
    info.innerHTML = '<div class="info-icon">i</div><p><strong>Rail Fence Cipher</strong> menyusun ulang posisi huruf melalui pola zig-zag. Key menentukan jumlah rail yang digunakan.</p>';
  }
}
function setOperation(operation) {
  state.operation = operation;
  const encrypt = operation === 'encrypt';
  $('encryptTab').classList.toggle('active', encrypt);
  $('decryptTab').classList.toggle('active', !encrypt);
  $('encryptTab').setAttribute('aria-pressed', String(encrypt));
  $('decryptTab').setAttribute('aria-pressed', String(!encrypt));
  $('inputLabel').textContent = encrypt ? 'PLAINTEXT' : 'CIPHERTEXT';
  $('messageInput').placeholder = encrypt ? 'Ketik pesan yang ingin dienkripsi...' : 'Tempel ciphertext yang ingin didekripsi...';
  $('processIcon').textContent = encrypt ? '↗' : '↙';
  $('processText').textContent = encrypt ? 'Enkripsi pesan' : 'Dekripsi pesan';
  $('resultTitle').textContent = encrypt ? 'Ciphertext' : 'Plaintext';
}
function setError(message) {
  $('resultStatus').textContent = '● PERIKSA INPUT';
  $('resultStatus').classList.add('failed');
  $('errorBox').textContent = message;
  $('errorBox').classList.remove('hidden');
}
function clearError() { $('errorBox').textContent = ''; $('errorBox').classList.add('hidden'); }
function showToast(message) {
  const toast = $('toast');
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 2200);
}
function runProcess() {
  clearError();
  try {
    const message = $('messageInput').value;
    const key = $('keyInput').value;
    let output;
    if (state.method === 'caesar') {
      const shift = Number(key);
      if (!Number.isInteger(shift) || key.trim() === '') throw new Error('Jumlah pergeseran harus berupa bilangan bulat.');
      output = caesar(message, shift, state.operation);
    } else if (state.method === 'vigenere') {
      output = vigenere(message, key, state.operation);
    } else {
      output = railFence(message, key, state.operation);
    }
    state.lastResult = output;
    $('resultOutput').textContent = output;
    $('resultOutput').classList.remove('placeholder');
    $('resultStatus').textContent = '● SELESAI';
    $('resultStatus').classList.remove('failed');
    $('resultTitle').textContent = state.operation === 'encrypt' ? 'Ciphertext' : 'Plaintext';
    $('resultMeta').textContent = `${methodName()} · ${state.operation === 'encrypt' ? 'Enkripsi' : 'Dekripsi'} · ${output.length} karakter`;
    $('resultArea').classList.add('has-result');
    $('resultArea').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (error) {
    setError(error instanceof Error ? error.message : 'Terjadi kesalahan saat memproses pesan.');
  }
}
function clearAll() {
  $('messageInput').value = '';
  state.lastResult = '';
  $('resultOutput').textContent = 'Hasil enkripsi atau dekripsi akan muncul di sini.';
  $('resultOutput').classList.add('placeholder');
  $('resultStatus').textContent = '● MENUNGGU';
  $('resultStatus').classList.remove('failed');
  $('resultMeta').textContent = 'Belum ada proses';
  $('charCount').textContent = '0 huruf A–Z';
  clearError();
  $('messageInput').focus();
}
function updateCount() {
  const count = normalizeText($('messageInput').value).length;
  $('charCount').textContent = `${count} huruf A–Z`;
}

methodButtons.forEach((button) => button.addEventListener('click', () => {
  if (state.method === 'caesar') $('keyInput').dataset.caesarValue = $('keyInput').value;
  if (state.method === 'vigenere') $('keyInput').dataset.vigenereValue = $('keyInput').value;
  if (state.method === 'railfence') $('keyInput').dataset.railfenceValue = $('keyInput').value;
  state.method = button.dataset.method;
  updateMethodUI();
  clearError();
}));
$('encryptTab').addEventListener('click', () => setOperation('encrypt'));
$('decryptTab').addEventListener('click', () => setOperation('decrypt'));
$('processBtn').addEventListener('click', runProcess);
$('clearBtn').addEventListener('click', clearAll);
$('messageInput').addEventListener('input', updateCount);
$('keyInput').addEventListener('input', () => {
  if (state.method === 'caesar') $('keyInput').dataset.caesarValue = $('keyInput').value;
  if (state.method === 'vigenere') $('keyInput').dataset.vigenereValue = $('keyInput').value;
  if (state.method === 'railfence') $('keyInput').dataset.railfenceValue = $('keyInput').value;
});
$('loadExampleBtn').addEventListener('click', () => {
  const examples = { vigenere: 'JARINGANKOMPUTER', caesar: 'HELLO WORLD', railfence: 'WEAREDISCOVERED' };
  $('messageInput').value = examples[state.method];
  updateCount();
  showToast('Contoh pesan dimuat.');
});
$('copyBtn').addEventListener('click', async () => {
  if (!state.lastResult) { showToast('Belum ada hasil untuk disalin.'); return; }
  try {
    await navigator.clipboard.writeText(state.lastResult);
    showToast('Hasil berhasil disalin.');
  } catch {
    const temporary = document.createElement('textarea');
    temporary.value = state.lastResult;
    document.body.appendChild(temporary); temporary.select();
    const copied = document.execCommand('copy'); temporary.remove();
    showToast(copied ? 'Hasil berhasil disalin.' : 'Tidak dapat menyalin otomatis.');
  }
});
$('useResultBtn').addEventListener('click', () => {
  if (!state.lastResult) { showToast('Proses pesan terlebih dahulu.'); return; }
  $('messageInput').value = state.lastResult;
  setOperation(state.operation === 'encrypt' ? 'decrypt' : 'encrypt');
  updateCount();
  clearError();
  $('messageInput').focus();
  showToast('Hasil dipindahkan. Periksa key sebelum memproses.');
});

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  state.deferredInstallPrompt = event;
  $('installBtn').classList.remove('hidden');
});
$('installBtn').addEventListener('click', async () => {
  if (!state.deferredInstallPrompt) return;
  state.deferredInstallPrompt.prompt();
  await state.deferredInstallPrompt.userChoice;
  state.deferredInstallPrompt = null;
  $('installBtn').classList.add('hidden');
});
window.addEventListener('appinstalled', () => {
  $('installBtn').classList.add('hidden');
  showToast('CipherLab berhasil dipasang.');
});

updateMethodUI();
setOperation('encrypt');
updateCount();
// Service workers require a secure context (HTTPS or localhost).
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch((error) => console.warn('Service worker tidak terdaftar:', error)));
}
