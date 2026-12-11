import './style.css'


import { initializeApp } from "firebase/app";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  setPersistence,
  browserLocalPersistence,
  onAuthStateChanged
} from "firebase/auth";

import { getFirestore, collection, addDoc, doc, setDoc, getDocs, deleteDoc } from "firebase/firestore";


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

setPersistence(auth, browserLocalPersistence)
  .catch((error) => {
    console.error("Persistence error:", error);
  });


/* === UI - Elementer === */
const loggedInView = document.querySelector<HTMLDivElement>("#logged-in-view")
const loggedOutView = document.querySelector<HTMLDivElement>("#logged-out-view")

const signInBtn = document.querySelector<HTMLButtonElement>("#sign-in-btn")
const registerBtn = document.querySelector<HTMLButtonElement>("#register-btn")
const signOutBtn = document.querySelector<HTMLButtonElement>("#sign-out-btn")


const emailInput = document.querySelector<HTMLInputElement>("#email-input")
const passwordInput = document.querySelector<HTMLInputElement>("#password-input")

const dogNameInput = document.querySelector<HTMLInputElement>("#dog-name-inp")
const dogBreedInput = document.querySelector<HTMLInputElement>("#dog-breed-inp")
const dogDobInput = document.querySelector<HTMLInputElement>("#dog-dob-inp")
const registerDogBtn = document.querySelector<HTMLButtonElement>("#register-dog-btn")

const firstNameInp = document.querySelector<HTMLInputElement>("#first-name-inp")
const lastNameInp = document.querySelector<HTMLInputElement>("#last-name-inp")

const dogList = document.querySelector<HTMLDivElement>("#dog-list")


/* === HENDELSESLYTTERE=== */
signInBtn?.addEventListener("click", authSignInWithEmail)
registerBtn?.addEventListener("click", authRegisterWithEmail)
signOutBtn?.addEventListener("click", authSignOut)
registerDogBtn?.addEventListener("click", registerDog)





/** === KJØREKODE === */
onAuthStateChanged(auth, (user) => {
  if (user) {
    showLoggedInView()
    loadDogs()
  } else {
    showLoggedOutView()
  }
})




/* === FUNKSJONER === */
function authSignInWithEmail() {
  const email: string = emailInput!.value
  const password: string = passwordInput!.value

  console.log("Signed in with email")
  signInWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {

      const user = userCredential.user;

      showLoggedInView()
    })
    .catch((error) => {
      console.error(error.message)
    });


}

function authRegisterWithEmail() {
  console.log("Registrert")

  const email: string = emailInput!.value
  const password: string = passwordInput!.value

  createUserWithEmailAndPassword(auth, email, password)
    .then(async (userCredential) => {

      const user = userCredential.user;
      const firstName: string = firstNameInp!.value
      const lastName: string = lastNameInp!.value

      await setDoc(doc(db, "users", user.uid), {
        firstName: firstName,
        lastName: lastName,
        email: user.email
      })

      emailInput!.value = ""
      passwordInput!.value = ""
      showLoggedInView()
      console.log(user.uid)
    })

    .catch((error) => {
      console.error(error.message)
    });


}

function authSignOut() {
  const auth = getAuth();
  signOut(auth).then(() => {
    showLoggedOutView()
  }).catch((error) => {
    console.error(error.message)
  });
}

/** == UI-FUNKSJONER == */
function showLoggedInView() {
  loggedInView!.style.display = "flex"
  loggedOutView!.style.display = "none"
}

function showLoggedOutView() {
  if (loggedInView) {
    loggedInView.style.display = "none"
  }
  if (loggedOutView) {
    loggedOutView.style.display = "flex"
  }
}

async function registerDog() {
  const user = auth.currentUser

  if (!user) {
    console.error("Ingen bruker logget in")
    return
  }

  const dogName = dogNameInput!.value
  const dogBreed = dogBreedInput!.value
  const dogDob = dogDobInput!.value

  try {
    const dogRef = await addDoc(collection(db, "users", user.uid, "dogs"), {
      name: dogName,
      breed: dogBreed,
      dob: dogDob
    })

    console.log("Hund lagret. Document ID:", dogRef.id)
    await loadDogs()
    dogNameInput!.value = ""
    dogBreedInput!.value = ""
    dogDobInput!.value = ""

  } catch (error) {
    console.error("Feil ved å lagre hund:", error)
  }
}

async function loadDogs() {
  const user = auth.currentUser

  if (!user || !dogList) {
    return
  }

  try {
    const dogSnapshot = await getDocs(
      collection(db, "users", user.uid, "dogs")
    )

    dogList.innerHTML = ""

    if (dogSnapshot.empty) {
      dogList.textContent = "Du har ikke registrert noen hunder enda."
      return
    }

    dogSnapshot.forEach((dogDoc) => {
      const dog = dogDoc.data()

      const dogElement = document.createElement("div")
      const dogName = document.createElement("h3")
      const dogBreed = document.createElement("p")
      const dogDob = document.createElement("p")

      dogName.textContent = dog.name
      dogBreed.textContent = "Rase: " + dog.breed
      dogDob.textContent = "Fødselsdato: " + dog.dob

      const deleteButton = document.createElement("button")
      deleteButton.textContent = "slett"
      deleteButton.addEventListener("click", () => {
        deleteDog(dogDoc.id)
      })

      dogElement.append(dogName, dogBreed, dogDob, deleteButton)
      dogList.appendChild(dogElement)
    })

  } catch (error) {
    console.error("Feil ved å laste hunder:", error)
  }
}

async function deleteDog(dogId: string) {
  const user = auth.currentUser

  if (!user) {
    console.error("Ingen bruker for tiden logget in")
    return
  }

  try {
    await deleteDoc(doc(db, "users", user.uid, "dogs", dogId))

    console.log("Sletting av hund vellykket")

    await loadDogs()

  } catch (error) {
    console.error("Feil ved å slette hund:", error)
  }
}