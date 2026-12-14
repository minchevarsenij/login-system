// Админ панел – достъпен само за роля "admin" (проверява се и в Security Rules)
import { collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db } from "./firebase.js";
import { requireAuth, logout } from "./guard.js";
import { showMessage, friendlyError, formatDate } from "./utils.js";

const msg = document.getElementById("message");
const tbody = document.getElementById("usersBody");

await requireAuth({ role: "admin" });
document.getElementById("logoutBtn").addEventListener("click", () => logout("logout"));

try {
  const snap = await getDocs(query(collection(db, "users"), orderBy("createdAt", "desc")));
  snap.forEach((d) => {
    const u = d.data();
    const tr = document.createElement("tr");
    [u.name, u.email, u.role, formatDate(u.createdAt), formatDate(u.lastLogin)].forEach((v) => {
      const td = document.createElement("td");
      td.textContent = v ?? "—"; // textContent → защита от XSS
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
} catch (err) {
  console.error(err);
  showMessage(msg, friendlyError(err));
}
