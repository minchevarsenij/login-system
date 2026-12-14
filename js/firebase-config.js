// =====================================================================
//  ТУК ПОСТАВЕТЕ ДАННИТЕ НА ВАШИЯ FIREBASE ПРОЕКТ
//  Firebase Console → Project settings → General → Your apps → Web app
// =====================================================================
export const firebaseConfig = {
  apiKey: "ВАШИЯТ_API_KEY",
  authDomain: "ВАШИЯТ_ПРОЕКТ.firebaseapp.com",
  projectId: "ВАШИЯТ_ПРОЕКТ",
  storageBucket: "ВАШИЯТ_ПРОЕКТ.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:0000000000000000"
};

// По желание (за оценка 5/6): reCAPTCHA v3 site key за Firebase App Check.
// Оставете празно, ако не сте го настроили.
export const recaptchaSiteKey = "";

// Изход след неактивност (минути)
export const INACTIVITY_MINUTES = 15;
