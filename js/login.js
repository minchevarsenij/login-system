// Вход + „Запомни ме“ (запазване на сесията)
import {
  signInWithEmailAndPassword, setPersistence, browserLocalPersistence,
  browserSessionPersistence, sendEmailVerification, signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc, updateDoc, setDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { auth, db } from "./firebase.js";
import { redirectIfLoggedIn } from "./guard.js";
import {
  showMessage, clearMessage, friendlyError, validateEmail, setupPasswordToggles,
  lockRemainingSeconds, registerFailedAttempt, resetAttempts, withButtonLock
} from "./utils.js";

redirectIfLoggedIn();
setupPasswordToggles();

const form = document.getElementById("loginForm");
const msg = document.getElementById("message");
const btn = document.getElementById("loginBtn");
const resendBtn = document.getElementById("resendBtn");

// Съобщения при пренасочване
const reasons = {
  timeout: ["Излязохте автоматично поради неактивност.", "info"],
  unverified: ["Моля, потвърдете имейла си преди вход.", "info"],
  logout: ["Излязохте успешно.", "success"]
};
const reason = new URLSearchParams(location.search).get("reason");
if (reasons[reason]) showMessage(msg, ...reasons[reason]);

form.addEventListener("submit", (e) => {
  e.preventDefault();
  clearMessage(msg);
  resendBtn.hidden = true;

  const locked = lockRemainingSeconds();
  if (locked > 0) {
    return showMessage(msg, `Твърде много неуспешни опити. Опитайте след ${Math.ceil(locked / 60)} мин.`);
  }

  const email = form.email.value.trim();
  const password = form.password.value;
  if (!validateEmail(email) || !password) {
    return showMessage(msg, "Въведете валиден имейл и парола.");
  }

  withButtonLock(btn, async () => {
    try {
      // „Запомни ме“: local = остава след затваряне на браузъра, session = до затваряне на раздела
      const remember = document.getElementById("remember").checked;
      await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);

      const { user } = await signInWithEmailAndPassword(auth, email, password);
      resetAttempts();

      if (!user.emailVerified) {
        showMessage(msg, "Имейлът ви не е потвърден. Проверете пощата си (и папка „Спам“).", "info");
        resendBtn.hidden = false;
        return;
      }

      await touchProfile(user);
      window.location.replace("dashboard.html");
    } catch (err) {
      console.error(err);
      if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        const left = registerFailedAttempt();
        showMessage(msg, `${friendlyError(err)} Оставащи опити: ${left}.`);
      } else {
        showMessage(msg, friendlyError(err));
      }
    }
  });
});

resendBtn.addEventListener("click", () =>
  withButtonLock(resendBtn, async () => {
    try {
      if (auth.currentUser) await sendEmailVerification(auth.currentUser);
      showMessage(msg, "Изпратихме нов имейл за потвърждение.", "success");
    } catch (err) {
      showMessage(msg, friendlyError(err));
    } finally {
      await signOut(auth);
      resendBtn.hidden = true;
    }
  })
);

// Записва времето на последния вход (създава профила, ако липсва)
async function touchProfile(user) {
  const ref = doc(db, "users", user.uid);
  try {
    await updateDoc(ref, { lastLogin: serverTimestamp() });
  } catch (err) {
    if (err.code === "not-found") {
      await setDoc(ref, {
        name: user.displayName || "Потребител",
        email: user.email,
        role: "user",
        createdAt: serverTimestamp(),
        lastLogin: serverTimestamp()
      });
    } else {
      console.error(err);
    }
  }
}
