// Регистрация: име, имейл, парола → профил в Firestore → имейл за потвърждение
import {
  createUserWithEmailAndPassword, updateProfile, sendEmailVerification, signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { auth, db } from "./firebase.js";
import { redirectIfLoggedIn } from "./guard.js";
import {
  showMessage, clearMessage, friendlyError, validateName, validateEmail, isStrongPassword,
  attachStrengthMeter, looksLikeBot, createMathCaptcha, setupPasswordToggles, withButtonLock
} from "./utils.js";

redirectIfLoggedIn();
setupPasswordToggles();

const form = document.getElementById("registerForm");
const msg = document.getElementById("message");
const btn = document.getElementById("registerBtn");
const captchaQ = document.getElementById("captchaQuestion");

attachStrengthMeter(form.password, document.getElementById("strengthBar"), document.getElementById("strengthLabel"));
let checkCaptcha = createMathCaptcha(captchaQ);

form.addEventListener("submit", (e) => {
  e.preventDefault();
  clearMessage(msg);

  const name = form.name.value.trim();
  const email = form.email.value.trim().toLowerCase();
  const password = form.password.value;
  const password2 = form.password2.value;

  // --- Защита от ботове ---
  if (looksLikeBot(form)) return showMessage(msg, "Заявката е отхвърлена. Опитайте отново.");
  if (!checkCaptcha(document.getElementById("captcha").value)) {
    checkCaptcha = createMathCaptcha(captchaQ);
    document.getElementById("captcha").value = "";
    return showMessage(msg, "Грешен отговор на проверката. Опитайте отново.");
  }

  // --- Валидация ---
  if (!validateName(name)) return showMessage(msg, "Името трябва да е 2–50 букви.");
  if (!validateEmail(email)) return showMessage(msg, "Невалиден имейл адрес.");
  if (!isStrongPassword(password)) return showMessage(msg, "Паролата не отговаря на изискванията.");
  if (password !== password2) return showMessage(msg, "Паролите не съвпадат.");
  if (!document.getElementById("terms").checked) return showMessage(msg, "Трябва да приемете условията.");

  withButtonLock(btn, async () => {
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(user, { displayName: name });

      // Профил в базата. Ролята винаги е "user" – Security Rules не позволяват друго.
      await setDoc(doc(db, "users", user.uid), {
        name,
        email,
        role: "user",
        createdAt: serverTimestamp()
      });

      await sendEmailVerification(user);
      await signOut(auth); // не пускаме потребителя, докато не потвърди имейла

      form.reset();
      checkCaptcha = createMathCaptcha(captchaQ);
      showMessage(msg, `Регистрацията е успешна! Изпратихме линк за потвърждение на ${email}. Потвърдете имейла и влезте.`, "success");
    } catch (err) {
      console.error(err);
      showMessage(msg, friendlyError(err));
    }
  });
});
