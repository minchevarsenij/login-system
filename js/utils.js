// Общи помощни функции: съобщения, валидация, анти-бот, заключване при грешни опити

export function showMessage(el, text, type = "error") {
  el.textContent = text;              // textContent → без XSS
  el.className = `message ${type}`;
  el.hidden = false;
}

export function clearMessage(el) {
  el.hidden = true;
  el.textContent = "";
}

// Превод на грешките от Firebase. Нарочно НЕ казваме дали имейлът съществува
// (защита от изброяване на акаунти).
export function friendlyError(err) {
  const map = {
    "auth/invalid-credential": "Грешен имейл или парола.",
    "auth/wrong-password": "Грешен имейл или парола.",
    "auth/user-not-found": "Грешен имейл или парола.",
    "auth/invalid-email": "Невалиден имейл адрес.",
    "auth/email-already-in-use": "Регистрацията не може да бъде завършена. Опитайте с друг имейл или влезте.",
    "auth/weak-password": "Паролата е твърде слаба.",
    "auth/too-many-requests": "Твърде много опити. Опитайте отново по-късно.",
    "auth/network-request-failed": "Няма връзка с интернет.",
    "auth/user-disabled": "Този акаунт е блокиран.",
    "permission-denied": "Нямате права за това действие."
  };
  return map[err?.code] || "Възникна грешка. Опитайте отново.";
}

// ---------- Валидация ----------
export function validateName(name) {
  return /^[\p{L} '-]{2,50}$/u.test(name.trim());
}

export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

// Политика за пароли: мин. 8 символа, малка, главна буква, цифра, специален символ
export function passwordChecks(pw) {
  return {
    length: pw.length >= 8,
    lower: /[a-zа-я]/.test(pw),
    upper: /[A-ZА-Я]/.test(pw),
    digit: /\d/.test(pw),
    special: /[^A-Za-zА-Яа-я0-9]/.test(pw)
  };
}

export function passwordScore(pw) {
  return Object.values(passwordChecks(pw)).filter(Boolean).length; // 0..5
}

export function isStrongPassword(pw) {
  return passwordScore(pw) === 5;
}

// Индикатор за сила на паролата
export function attachStrengthMeter(input, bar, label) {
  const names = ["Много слаба", "Много слаба", "Слаба", "Средна", "Добра", "Силна"];
  input.addEventListener("input", () => {
    const s = passwordScore(input.value);
    bar.style.width = `${s * 20}%`;
    bar.dataset.score = s;
    label.textContent = input.value ? names[s] : "";
  });
}

// ---------- Защита от ботове ----------
// 1) Honeypot – скрито поле, което хората не виждат, но ботовете попълват.
// 2) Време за попълване – ботовете изпращат формата за под 3 секунди.
// 3) Математическа задача (проста CAPTCHA).
const formLoadedAt = Date.now();

export function looksLikeBot(form) {
  const honeypot = form.querySelector('input[name="website"]');
  if (honeypot && honeypot.value) return true;
  if (Date.now() - formLoadedAt < 3000) return true;
  return false;
}

export function createMathCaptcha(questionEl) {
  const a = Math.floor(Math.random() * 9) + 1;
  const b = Math.floor(Math.random() * 9) + 1;
  questionEl.textContent = `Колко е ${a} + ${b}?`;
  return (answer) => Number(answer) === a + b;
}

// ---------- Заключване при много грешни опити (rate limiting в браузъра) ----------
const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 5;
const KEY = "loginAttempts";

function readAttempts() {
  try { return JSON.parse(localStorage.getItem(KEY)) || { count: 0, until: 0 }; }
  catch { return { count: 0, until: 0 }; }
}

export function lockRemainingSeconds() {
  const a = readAttempts();
  return Math.max(0, Math.ceil((a.until - Date.now()) / 1000));
}

export function registerFailedAttempt() {
  const a = readAttempts();
  a.count += 1;
  if (a.count >= MAX_ATTEMPTS) {
    a.until = Date.now() + LOCK_MINUTES * 60 * 1000;
    a.count = 0;
  }
  localStorage.setItem(KEY, JSON.stringify(a));
  return MAX_ATTEMPTS - a.count;
}

export function resetAttempts() {
  localStorage.removeItem(KEY);
}

// Бутони „покажи/скрий паролата“
export function setupPasswordToggles() {
  document.querySelectorAll(".toggle-pw").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.dataset.target);
      input.type = input.type === "password" ? "text" : "password";
    });
  });
}

export function formatDate(ts) {
  if (!ts?.toDate) return "—";
  return ts.toDate().toLocaleString("bg-BG");
}

// Блокира бутона по време на заявка (против двойно изпращане)
export async function withButtonLock(button, fn) {
  button.disabled = true;
  try { return await fn(); } finally { button.disabled = false; }
}
