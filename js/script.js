async function deriveKey(password, salt) {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 150000, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(
      null,
      Array.from(bytes.subarray(i, i + chunk)),
    );
  }
  return btoa(binary);
}

function base64ToArrayBuffer(base64) {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

async function encryptData(plainBuffer, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt.buffer);
  const cipher = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    plainBuffer,
  );
  const out = new Uint8Array(
    salt.byteLength + iv.byteLength + cipher.byteLength,
  );
  out.set(salt, 0);
  out.set(iv, salt.byteLength);
  out.set(new Uint8Array(cipher), salt.byteLength + iv.byteLength);
  return arrayBufferToBase64(out.buffer);
}

async function decryptData(base64, password) {
  const buf = base64ToArrayBuffer(base64);
  const arr = new Uint8Array(buf);
  const salt = arr.slice(0, 16);
  const iv = arr.slice(16, 28);
  const cipher = arr.slice(28);
  const key = await deriveKey(password, salt.buffer);
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    cipher.buffer,
  );
  return plain;
}

function downloadBlob(data, filename) {
  const url = URL.createObjectURL(data);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

document.addEventListener("DOMContentLoaded", () => {
  const pw = document.getElementById("password");
  const plain = document.getElementById("plaintext");
  const cipher = document.getElementById("ciphertext");
  const encryptBtn = document.getElementById("encryptBtn");
  const decryptBtn = document.getElementById("decryptBtn");
  const copyBtn = document.getElementById("copyBtn");
  const fileInput = document.getElementById("fileInput");
  const fileNameDisplay = document.getElementById("fileName");
  const encryptFileBtn = document.getElementById("encryptFileBtn");
  const decryptFileBtn = document.getElementById("decryptFileBtn");

  fileInput.addEventListener("change", () => {
    fileNameDisplay.textContent = fileInput.files.length
      ? fileInput.files[0].name
      : "Nenhum arquivo selecionado";
  });

  encryptBtn.addEventListener("click", async () => {
    try {
      if (!pw.value) return alert("Informe uma senha.");
      const enc = new TextEncoder().encode(plain.value);
      const out = await encryptData(enc.buffer, pw.value);
      cipher.value = out;
    } catch (e) {
      alert("Erro ao criptografar: " + (e.message || e));
    }
  });

  decryptBtn.addEventListener("click", async () => {
    try {
      if (!pw.value) return alert("Informe a senha.");
      if (!cipher.value) return alert("Campo de resultado vazio.");
      const plainBuf = await decryptData(cipher.value.trim(), pw.value);
      const txt = new TextDecoder().decode(plainBuf);
      plain.value = txt;
    } catch (e) {
      alert("Erro ao descriptografar: " + (e.message || e));
    }
  });

  copyBtn.addEventListener("click", async () => {
    if (!cipher.value) return;
    try {
      await navigator.clipboard.writeText(cipher.value);
      alert("✓ Copiado!");
    } catch {
      alert("Falha ao copiar");
    }
  });

  encryptFileBtn.addEventListener("click", async () => {
    try {
      if (!fileInput.files.length)
        return alert("Selecione um arquivo primeiro.");
      if (!pw.value) return alert("Informe uma senha.");
      const f = fileInput.files[0];
      const ab = await f.arrayBuffer();
      const out = await encryptData(ab, pw.value);
      const blob = new Blob([out], { type: "text/plain" });
      downloadBlob(blob, f.name + ".enc.txt");
    } catch (e) {
      alert("Erro: " + (e.message || e));
    }
  });

  decryptFileBtn.addEventListener("click", async () => {
    try {
      if (!fileInput.files.length)
        return alert(
          "Selecione um arquivo contendo base64 (produzido pela UI).",
        );
      if (!pw.value) return alert("Informe a senha.");
      const f = fileInput.files[0];
      const text = await f.text();
      const plainBuf = await decryptData(text.trim(), pw.value);
      const blob = new Blob([plainBuf]);
      downloadBlob(blob, f.name.replace(/\.enc(\.txt)?$/, "") + ".dec");
    } catch (e) {
      alert("Erro: " + (e.message || e));
    }
  });
});
