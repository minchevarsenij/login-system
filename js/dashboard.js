// Защитена страница „Моят профил“
import { updateProfile, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { auth, db } from "./firebase.js";
import { requireAuth, logout } from "./guard.js";
import { showMessage, friendlyError, validateName, formatDate, withButtonLock } from "./utils.js";

const msg = document.getElementById("message");
const $ = (id) => document.getElementById(id);

const { user, profile } = await requireAuth();

const roleNames = { user: "Потребител", admin: "Администратор" };
$("userName").textContent = profile?.name || user.displayName || "";
$("userEmail").textContent = user.email;
$("userRole").textContent = roleNames[profile?.role] || "Потребител";
$("userCreated").textContent = formatDate(profile?.createdAt);
$("userLastLogin").textContent = formatDate(profile?.lastLogin);
$("newName").value = profile?.name || "";
$("adminLink").hidden = profile?.role !== "admin";

if (new URLSearchParams(location.search).get("reason") === "forbidden") {
  showMessage(msg, "Нямате достъп до тази страница.");
}

$("logoutBtn").addEventListener("click", () => logout("logout"));

$("nameForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("newName").value.trim();
  if (!validateName(name)) return showMessage(msg, "Името трябва да е 2–50 букви.");

  withButtonLock($("nameBtn"), async () => {
    try {
      await updateDoc(doc(db, "users", user.uid), { name });
      await updateProfile(auth.currentUser, { displayName: name });
      $("userName").textContent = name;
      showMessage(msg, "Името е променено.", "success");
    } catch (err) {
      showMessage(msg, friendlyError(err));
    }
  });
});

$("resetPwBtn").addEventListener("click", () =>
  withButtonLock($("resetPwBtn"), async () => {
    try {
      await sendPasswordResetEmail(auth, user.email);
      showMessage(msg, "Изпратихме линк за смяна на паролата на имейла ви.", "success");
    } catch (err) {
      showMessage(msg, friendlyError(err));
    }
  })
);
