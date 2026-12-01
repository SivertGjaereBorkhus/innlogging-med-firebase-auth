import './style.css'

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc
}
  from "firebase/firestore";
// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAbfKccVY-GRlbHRpO_wlF3_jXXrRUb97o",
  authDomain: "innlogging-f7a54.firebaseapp.com",
  projectId: "innlogging-f7a54",
  storageBucket: "innlogging-f7a54.firebasestorage.app",
  messagingSenderId: "564249116544",
  appId: "1:564249116544:web:86b28dd5509e80db008b65",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);


/* === UI - Elementer === */
const loggedInView = document.querySelector<HTMLDivElement>("#logged-in-view")
const loggedOutView = document.querySelector<HTMLDivElement>("#logged-out-view")
const signInBtn = document.querySelector<HTMLButtonElement>("#sign-in-btn")
const registerBtn = document.querySelector<HTMLButtonElement>("#register-btn")
const emailInput = document.querySelector<HTMLInputElement>("#email-input")
const passwordInput = document.querySelector<HTMLInputElement>("#password-input")

/* === HENDELSESLYTTERE=== */
signInBtn?.addEventListener("click", authSignInWithEmail)
registerBtn?.addEventListener("click", authRegisterWithEmail)




/** === KJØREKODE === */
showLoggedOutView()




/* === FUNKSJONER === */
function authSignInWithEmail() {
  const email: string = emailInput.value
  const password: string = passwordInput.value

  console.log("Signed in with email")
  signInWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      // Signed in 
      const user = userCredential.user;
      // ...
      showLoggedInView()
    })
    .catch((error) => {
      const errorCode = error.code;
      const errorMessage = error.message;
    });


}

function authRegisterWithEmail() {
  console.log("Registrert")

  const email: string = emailInput.value
  const password: string = passwordInput.value

  createUserWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      // Signed up 
      const user = userCredential.user;
      // ...
    })
  console.log("Registered with email")
    .catch((error) => {
      const errorCode = error.code;
      const errorMessage = error.message;
      // ..
    });

  emailInput.value = ""
  passwordInput.value = ""
}


/** == UI-FUNKSJONER == */
function showLoggedInView() {
  loggedInView.style.display = "flex"
  loggedOutView.style.display = "none"
}

function showLoggedOutView() {
  if (loggedInView) {
    loggedInView.style.display = "none"
  }
  if (loggedOutView) {
    loggedOutView.style.display = "none"
  }
}

/** == FIRESTORE-TING== */
//await addDoc(collection(db, "users"), {
//  firstName: "Sivert",
//  lastName: "Gjære Borkhus",
//  noOfCats: 1
//})

const firstNameInp = document.querySelector<HTMLInputElement>("#first-name-inp")
const lastNameInp = document.querySelector<HTMLInputElement>("#last-name-inp")
const noOfCatsInp = document.querySelector<HTMLInputElement>("#no-of-cats-inp")
const addToDbBtn = document.querySelector<HTMLButtonElement>("#add-to-db-btn")

addToDbBtn?.addEventListener("click", addToDb)

async function addToDb() {
  const firstName: string = firstNameInp.value
  const lastName: string = lastNameInp.value
  const noOfCats: number = Number(noOfCatsInp.value)

  await addDoc(collection(db, "users"), {
    firstName: firstName,
    lastName: lastName,
    noOfCats: noOfCats,
  })
}