# Логин система (JavaScript + Firebase)

Уеб приложение с регистрация, вход, потвърждение на имейл, забравена парола,
защитени страници, роли и Security Rules. Чист HTML/CSS/JavaScript (ES модули) + Firebase.

## Структура

```
login-system/
├── index.html          – Вход
├── register.html       – Регистрация
├── forgot.html         – Забравена парола
├── dashboard.html      – Защитена страница (профил)
├── admin.html          – Защитена страница само за администратори
├── css/style.css
├── js/
│   ├── firebase-config.js  ← ТУК слагате ключовете на проекта си
│   ├── firebase.js         – инициализация (Auth, Firestore, App Check)
│   ├── guard.js            – защита на страниците, изход при неактивност
│   ├── utils.js            – валидация, анти-бот, заключване при грешни опити
│   ├── login.js / register.js / forgot.js / dashboard.js / admin.js
├── firestore.rules     – Security Rules за базата данни
└── firebase.json       – настройки за Firebase Hosting + защитни HTTP хедъри
```

## Настройка (≈10 минути)

1. Отидете на https://console.firebase.google.com → **Add project**.
2. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable**.
3. **Authentication → Settings → User actions → Email enumeration protection** – включете.
4. **Authentication → Settings → Authorized domains** – трябва да има `localhost` и `127.0.0.1`
   (добавете `127.0.0.1`, ако го няма).
5. **Build → Firestore Database → Create database** (production mode).
6. **Firestore → Rules** – копирайте съдържанието на `firestore.rules` → **Publish**.
7. **Project settings → General → Your apps → Web (</>)** – регистрирайте приложение и копирайте
   обекта `firebaseConfig` в `js/firebase-config.js`.

## Стартиране във VS Code

1. **File → Open Folder…** → изберете папката `login-system`.
2. Инсталирайте разширението **Live Server** (VS Code ще го предложи автоматично).
3. Десен бутон върху `index.html` → **Open with Live Server**.

> Не отваряйте файла с двоен клик (`file://`) – ES модулите изискват локален сървър.

## Роли

Регистрацията създава потребители с роля **user**. Ролята **admin** не може да се избере
при регистрация (Security Rules забраняват). За да направите някого администратор:
Firestore → колекция `users` → документа на потребителя → полето `role` → `admin`.
Администраторът вижда **Админ панел** със списък на всички потребители.

## Как са изпълнени критериите

| Критерий | Къде / как |
|---|---|
| Регистрация с име, имейл, парола | `register.html`, `js/register.js` |
| Профили в база данни | Firestore колекция `users/{uid}` (име, имейл, роля, дати) |
| Потвърждение на имейл | `sendEmailVerification`; без потвърждение входът е отказан |
| Вход и изход | `js/login.js`, бутон „Изход“ (`logout` в `js/guard.js`) |
| Забравена парола | `forgot.html` → `sendPasswordResetEmail` |
| Запазване на сесията | „Запомни ме“: `browserLocalPersistence` / `browserSessionPersistence` |
| Защита на страниците | `requireAuth()` в `js/guard.js` – пренасочва невлезли / непотвърдени / без роля |
| Security Rules | `firestore.rules` – само собственикът чете профила си, ролята не може да се сменя сам, валидация на полетата, всичко друго е забранено |
| Защита от ботове | honeypot поле, проверка за време на попълване, математическа CAPTCHA, по желание reCAPTCHA v3 чрез **Firebase App Check** |
| Допълнителна сигурност | политика за силни пароли + индикатор; заключване за 5 мин. след 5 грешни опита; изход след 15 мин. неактивност; изход във всички раздели; общи съобщения за грешки (без изброяване на акаунти); `textContent` вместо `innerHTML` (XSS); блокиране на двойно изпращане; CSP и други защитни хедъри в `firebase.json` |

## По желание: reCAPTCHA v3 / App Check

1. https://www.google.com/recaptcha/admin → създайте ключ **reCAPTCHA v3** за `localhost` и вашия домейн.
2. Firebase Console → **App Check** → регистрирайте уеб приложението с reCAPTCHA v3 (secret key).
3. Поставете **site key** в `recaptchaSiteKey` в `js/firebase-config.js`.
4. В App Check включете **Enforce** за Authentication и Firestore.

## Публикуване онлайн (по желание)

```
npm install -g firebase-tools
firebase login
firebase use --add
firebase deploy
```
