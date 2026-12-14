// Защита на страниците от неоторизиран достъп + автоматичен изход при неактивност
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { auth, db } from "./firebase.js";
import { INACTIVITY_MINUTES } from "./firebase-config.js";

/**
 * Пуска потребителя в страницата само ако е влязъл и е потвърдил имейла си.
 * @param {{ role?: "admin" }} options – ако е зададено role: "admin", изисква администратор
 * @returns {Promise<{user, profile}>}
 */
export function requireAuth(options = {}) {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      unsubscribe();

      if (!user) return redirect("index.html");
      if (!user.emailVerified) {
        await signOut(auth);
        return redirect("index.html?reason=unverified");
      }

      let profile = null;
      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        profile = snap.exists() ? snap.data() : null;
      } catch (e) {
        console.error(e);
      }

      if (options.role && profile?.role !== options.role) {
        return redirect("dashboard.html?reason=forbidden");
      }

      startInactivityTimer();
      document.body.classList.remove("auth-pending"); // показваме съдържанието
      resolve({ user, profile });
    });
  });
}

// Ако потребителят вече е влязъл, не му показваме login/register
export function redirectIfLoggedIn(target = "dashboard.html") {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    unsubscribe();
    if (user && user.emailVerified) redirect(target);
  });
}

export async function logout(reason) {
  await signOut(auth);
  sessionStorage.clear();
  redirect(reason ? `index.html?reason=${reason}` : "index.html");
}

function redirect(page) {
  window.location.replace(page); // replace → бутонът „Назад“ не връща към защитената страница
}

function startInactivityTimer() {
  let timer;
  const reset = () => {
    clearTimeout(timer);
    timer = setTimeout(() => logout("timeout"), INACTIVITY_MINUTES * 60 * 1000);
  };
  ["click", "keydown", "mousemove", "scroll", "touchstart"].forEach((ev) =>
    window.addEventListener(ev, reset, { passive: true })
  );
  reset();
}

// Изход едновременно във всички отворени раздели
onAuthStateChanged(auth, (user) => {
  if (!user && document.body?.dataset.protected === "true") redirect("index.html");
});
