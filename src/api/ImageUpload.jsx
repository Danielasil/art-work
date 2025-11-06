import {storage, firestore} from "../firebaseConfig";
import {
  ref, 
  getStorage,
  getDownloadURL, 
  uploadBytesResumable,
  } from "firebase/storage";
import { editProfile } from "./FirestoreAPI";
import { getAuth } from "firebase/auth";
import {doc, getDoc} from "firebase/firestore";


export const uploadImage = (file) => {
  return new Promise(async (resolve, reject) => {
    const auth = getAuth();
    const user = auth.currentUser;

    if (!user) return reject(new Error("No current user provided"));
    if (!file) return reject(new Error("No file provided"));

    const userId = user.uid;
    const fileName = `${Date.now()}_${file.name}`;
    const profilePicsRef = ref(storage, `profileImages/${userId}/${fileName}`);

    const uploadTask = uploadBytesResumable(profilePicsRef, file);

    uploadTask.on(
      "state_changed",
      null,
      (error) => reject(error),
      async () => {
        try {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          const userDocRef = doc(firestore, "users", userId);
          const userDocSnap = await getDoc(userDocRef);

          if (userDocSnap.exists()) {
            await editProfile(userId, { imageLink: url });
          } else {
            console.warn("⚠️ User document not found in Firestore. Skipping imageLink update.");
          }

          resolve(url);
        } catch (err) {
          reject(err);
        }
      }
    );
  });
};

export const uploadPostImage = async (files, setProgress, postUserId = null) => {
  const auth = getAuth();
  const user = auth.currentUser;
  const userId = typeof postUserId === "string" && postUserId.trim()
    ? postUserId.trim()
    : user?.uid;

  if (!userId) {
    throw new Error("No authenticated user and no valid postUserId provided");
  }
  const userDocRef = doc(firestore, "users", userId);
  const userDocSnap = await getDoc(userDocRef);
  if (!userDocSnap.exists()) {
    throw new Error(`User document does not exist for ID: ${userId}`);
  }

  const fileList = Array.isArray(files) ? files : [files];
  const urls = [];

  for (const file of fileList) {
    if (!file || typeof file.name !== "string") {
      console.warn("⚠️ Skipping invalid file:", file);
      continue;
    }

    const safeName = file.name.replace(/[^\w.-]/g, "_");
    const fileName = `${Date.now()}_${safeName}`;
    const storageRef = ref(storage, `postImages/${userId}/${fileName}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    await new Promise((resolve, reject) => {
      uploadTask.on(
        "state_changed",
        (snapshot) => {
          if (typeof setProgress === "function") {
            const progressPercent = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setProgress(progressPercent);
          }
        },
        (error) => reject(error),
        async () => {
          try {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            urls.push(downloadURL);
            resolve();
          } catch (err) {
            reject(err);
          }
        }
      );
    });
  }

  return urls;
};