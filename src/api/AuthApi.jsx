import {
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword, 
    GoogleAuthProvider,
    signInWithPopup,
    signOut,
  } 
from "firebase/auth";
import { auth } from "../firebaseConfig";
import { postUserData } from "./FirestoreAPI";

export const LoginAPI = async (email, password) => {
  try {
    const response = await signInWithEmailAndPassword(auth, email, password);
    const user = response.user;

    localStorage.setItem(
      "currentUser",
      JSON.stringify({
        userID: user.uid,
        name: user.displayName || user.email.split("@")[0],
        email: user.email,
        imageLink: user.photoURL || "",
      })
    );

    return user;
  } catch (err) {
    console.error("Login error:", err);
    throw new Error("Incorrect credentials"); 
  }
};

export const RegisterAPI = async (email, password) => {
  try {
    const response = await createUserWithEmailAndPassword(auth, email, password);
    const user = response.user;

    const userData = {
      userID: user.uid,
      name: user.displayName || user.email.split("@")[0],
      email: user.email,
      imageLink: user.photoURL || "",
    };

    localStorage.setItem("currentUser", JSON.stringify(userData));
    await postUserData(userData);

    return response;
  } catch (err) {
    console.error("Register error:", err);
    return err;
  }
};

export const GoogleSignAPI = async () => {
  try {
    const googleProvider = new GoogleAuthProvider();
    const response = await signInWithPopup(auth, googleProvider);
    const user = response.user;

    const userData = {
      userID: user.uid,
      name: user.displayName || user.email.split("@")[0],
      email: user.email,
      imageLink: user.photoURL || "",
    };

    localStorage.setItem("currentUser", JSON.stringify(userData)); 
    await postUserData(userData);

    return response;
  } catch (err) {
    console.error("Google login error:", err);
    return err;
  }
};

export const onLogout = async () => {
  try {
    await signOut(auth);
    localStorage.removeItem("currentUser");
  } catch (err) {
    console.error("Logout error:", err);
    return err;
  }
};