function getMessage(key) {
  const lang = chrome.i18n.getMessage("@@ui_locale").split('-')[0];
  return chrome.i18n.getMessage(key) || key;
}

function applyTranslations() {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    el.textContent = getMessage(key);
  });
}

function generatePassword(options) {
  const charset = [
    options.lowercase ? "abcdefghijkmnopqrstuvwxyz" : "",
    options.uppercase ? "ABCDEFGHJKLMNPQRSTUVWXYZ" : "",
    options.numbers ? "23456789" : "",
    options.symbols ? "!@#$%^&*_-+=" : ""
  ].join("");

  let password = "";
  for (let i = 0; i < options.length; i++) {
    const randomIndex = crypto.getRandomValues(new Uint32Array(1))[0] % charset.length;
    password += charset[randomIndex];
  }
  return password;
}

document.addEventListener("DOMContentLoaded", () => {
  applyTranslations();

  const generateBtn = document.getElementById("generateBtn");
  const passwordField = document.getElementById("passwordField");
  const copyBtn = document.getElementById("copyBtn");

  generateBtn.addEventListener("click", () => {
    const options = {
      length: parseInt(document.getElementById("length").value),
      symbols: document.getElementById("symbols").checked,
      numbers: document.getElementById("numbers").checked,
      uppercase: document.getElementById("uppercase").checked,
      lowercase: document.getElementById("lowercase").checked,
    };
    const password = generatePassword(options);
    passwordField.value = password;

    const useCloud = document.getElementById("cloudSwitch").checked;
    if (!useCloud) {
      chrome.storage.local.get("passwords", (data) => {
        const stored = data.passwords || [];
        stored.push(password);
        chrome.storage.local.set({ passwords: stored });
      });
    }
  });

  copyBtn.addEventListener("click", () => {
    passwordField.select();
    document.execCommand("copy");
  });
});