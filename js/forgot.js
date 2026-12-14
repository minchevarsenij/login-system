// Възстановяване на забравена парола
import { sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { auth } from "./firebase.js";
import { showMessage, clearMessage, friendlyError, validateEmail, looksLikeBot, withButtonLock } from "./utils.js";

const form = document.getElementById("forgotForm");
const msg = document.getElementById("message");
const btn = document.getElementById("forgotBtn");

// Еднакво съобщение, независимо дали имейлът съществува (без изброяване на акаунти)
const GENERIC_OK = "Ако съществува акаунт с този имейл, ще получите линк за нова парола.";

form.addEventListener("submit", (e) => {
  e.preventDefault();
  clearMessage(msg);

  const email = form.email.value.trim().toLowerCase();
  if (looksLikeBot(form)) return showMessage(msg, "Заявката е отхвърлена.");
  if (!validateEmail(email)) return showMessage(msg, "Невалиден имейл адрес.");

  withButtonLock(btn, async () => {
    try {
      await sendPasswordResetEmail(auth, email);
      showMessage(msg, GENERIC_OK, "success");
    } catch (err) {
      if (err.code === "auth/user-not-found") showMessage(msg, GENERIC_OK, "success");
      else showMessage(msg, friendlyError(err));
    }
  });
});
