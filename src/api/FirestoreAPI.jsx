
import { firestore } from "../firebaseConfig";
import { getCurrentTimestamp } from "../helpers/useMoment";
import { getAuth } from "firebase/auth";
import {
  addDoc,
  setDoc,
  collection,
  onSnapshot,
  doc,
  updateDoc,
  query,
  where,
  deleteDoc,
  serverTimestamp,
  getDocs,
  getDoc
} from "firebase/firestore";
import { toast } from "react-toastify";

let posts = collection(firestore, "posts");
let userRef = collection(firestore, "users");
let likeRef = collection(firestore, "likes");
let commentsRef = collection(firestore, "comments");

let connectionsRef = collection(firestore, "connections");
export { connectionsRef };

let viewsRef = collection(firestore, "views");
export { viewsRef };

export const postStatus = (postObject) => {
  addDoc(posts, postObject)
    .then(() => {
     
    })
    .catch((err) => {
      console.log(err);
    });
};

export const getStatus = (setAllStatuses) => {
  const unsubscribe = onSnapshot(posts, (response) => {
    const statuses = response.docs.map((doc) => ({ ...doc.data(), id: doc.id }));
    setAllStatuses(statuses);
  });

  return unsubscribe;
};

export const postUserData = async (object) => {
  try {
    const auth = getAuth();
    const user = auth.currentUser;
    if (!user) throw new Error("No authenticated user");

    const userDocRef = doc(firestore, "users", user.uid);

    await setDoc(userDocRef, {
      ...object,
      userID: user.uid,
    }, { merge: true });

    console.log("User data merged successfully for:", user.uid);
  } catch (err) {
    console.error("Error updating user data:", err);
  }
};
export const getCurrentUser = (setCurrentUser) => {
  let currentEmail = localStorage.getItem("userEmail")?.toLowerCase();
  let isMounted = true;

  const unsubscribe = onSnapshot(userRef, (response) => {
    if (!isMounted) return;

    const user = response.docs
      .map((doc) => ({
        ...doc.data(),
        userID: doc.id,
        id: doc.id,
      }))
      .find((item) => item.email?.toLowerCase() === currentEmail) || null;

    setCurrentUser(user);
  });

  return () => {
    isMounted = false;
    unsubscribe();
  };
};

export const getSingleStatus = (setAllStatus, id) => {
  const postRef = collection(firestore, "posts");
  const singlePostQuery = query(postRef, where("userID", "==", id));

  onSnapshot(singlePostQuery, (response) => {
    setAllStatus(
      response.docs.map((doc) => ({ ...doc.data(), id: doc.id }))
    );
  });
};

export const getSingleUser = (setCurrentUser, email) => {
  const singleUserQuery = query(userRef, where("email", "==", email))
  onSnapshot(singleUserQuery, (response) => {
    setCurrentUser(
      response.docs.map((docs) => {
        return { ...docs.data(), id: docs.id };
      })[0]
    );
  });
};

export const getAllUsers = (setAllUsers) => {
  onSnapshot(userRef, (response) => {
    setAllUsers(
      response.docs.map((docs) => {
        return { ...docs.data(), id: docs.id };
      })
    );
  });
};

export const editProfile = async (userID, payload) => {
  if (!userID) {
    console.error("No user ID provided for profile update");
    return;
  }

  const userDocRef = doc(firestore, "users", userID);

  try {
    await setDoc(userDocRef, payload, { merge: true });
    
  } catch (err) {
    console.error("Error updating profile:", err);
  }
};

export const likePost = (userID, postId, liked) => {
  try {
    let docToLike = doc(likeRef, `${userID}_${postId}`);
    if (liked) {
      deleteDoc(docToLike);
    }
    else {
      setDoc(docToLike, { userID, postId });
    }

  } catch (err) {
    console.log(err)
  }
};

export const getLikesByUser = (userID, postId, setLiked, setLikeCount) => {
  try {
    let likeQuery = query(likeRef, where('postId', '==', postId))

    onSnapshot(likeQuery, (response) => {
      let likes = response.docs.map((doc) => doc.data());
      let likeCount = likes.length;
      const isLinked = likes.some((like) => like.userID === userID);

      setLikeCount(likeCount);
      setLiked(isLinked);
    });
  }
  catch (err) {
    console.log(err)
  }
};

export const postComment = (postId, comment, timeStamp, userID) => {
  try {
    addDoc(commentsRef, { postId, comment, timeStamp, userID });
  } catch (err) {
    console.log(err);
  }
};

export const getComments = (postId, setComments) => {
  try {
    let singlePostQuery = query(commentsRef, where('postId', '==', postId))
    onSnapshot(singlePostQuery, (response) => {
      const comments = response.docs.map((doc) => {
        return {
          id: doc.id,
          ...doc.data(),
        };
      });
      setComments(comments);
    });
  } catch (err) {
    console.log(err)
  };
};

export const updatePost = (id, status, postImage) => {
  let docToUpdate = doc(posts, id);
  try {
    updateDoc(docToUpdate, { status, postImage, });
  }
  catch (err) {
    console.log(err);
  }
};

export const updateArticle = async (id, title, content, bannerImage = []) => {
  const docToUpdate = doc(posts, id);
  try {
    const imageToSave = Array.isArray(bannerImage)
      ? bannerImage[0] || null
      : bannerImage;

    await updateDoc(docToUpdate, { title, content, bannerImage: imageToSave });
  } catch (err) {
    console.log("Error updating article:", err);
    throw err;
  }
};

export const deletePost = (id) => {
  let docToUpdate = doc(posts, id);
  try {
    deleteDoc(docToUpdate);
    toast.success("Post has been deleted")
  } catch (err) {
    console.log(err);
  }
};

export const addConnection = (userID, targetId) => {
  try {
    let connectionToAdd = doc(connectionsRef, `${userID}_${targetId}`);
    setDoc(connectionToAdd, {
      userID,
      targetId,
      timestamp: serverTimestamp()
    });
    toast.success("Connection Added!")
  } catch (err) {
    console.log(err)
  }
};

export const getConnections = (userID, targetId, setIsConnected) => {
  try {
    let connectionsQuery = query(connectionsRef, where('targetId', '==', targetId))

    onSnapshot(connectionsQuery, (response) => {
      let connections = response.docs.map((doc) => doc.data());
      const isConnected = connections.some((connection) => connection.userID === userID);
      setIsConnected(isConnected);
    });
  }
  catch (err) {
    console.log(err)
  }
};

export const getAllConnections = (userID, setConnectionsArray) => {
  try {
    let connectionsQuery = query(connectionsRef, where('userID', '==', userID));
    onSnapshot(connectionsQuery, (response) => {
      const connections = response.docs.map((doc) => doc.data());
      setConnectionsArray(connections);
    });
  } catch (err) {
    console.log(err);
  }
};

export const addProfileView = async (viewedUserId, viewerUserId) => {
  try {
    if (!viewedUserId || !viewerUserId || viewedUserId === viewerUserId) return;

    const today = new Date().toDateString();
    const q = query(
      viewsRef,
      where("viewedUserId", "==", viewedUserId),
      where("viewerUserId", "==", viewerUserId),
      where("date", "==", today)
    );

    const existing = await getDocs(q);
    if (!existing.empty) return;

    await addDoc(viewsRef, {
      viewedUserId,
      viewerUserId,
      timestamp: serverTimestamp(),
      date: today,
    });

  } catch (err) {
    console.error("Error adding profile view:", err);
  }
};

export const getProfileViews = (userID, setViewsCount) => {
  try {
    const q = query(viewsRef, where("viewedUserId", "==", userID));
    onSnapshot(q, (response) => {
      setViewsCount(response.docs.length);
    });
  } catch (err) {
    console.error("Error getting profile views:", err);
  }
};

export const deleteConnection = async (currentUserId, targetUserId) => {
  
  try {
    const q1 = query(
      connectionsRef,
      where("userID", "==", currentUserId),
      where("targetId", "==", targetUserId)
    );
    const snapshot1 = await getDocs(q1);
    snapshot1.forEach(async (doc) => await deleteDoc(doc.ref));
    const q2 = query(
      connectionsRef,
      where("userID", "==", targetUserId),
      where("targetId", "==", currentUserId)
    );
    const snapshot2 = await getDocs(q2);
    snapshot2.forEach(async (doc) => await deleteDoc(doc.ref));
   } catch (error) {
    console.error(error);
  }
};

export const getMostViewedProfile = async (userId) => {
  try {
   
    const q = query(viewsRef, where("viewerUserId", "==", userId));
    const snapshot = await getDocs(q);

    const counts = {};
    snapshot.forEach(doc => {
      const { viewedUserId } = doc.data();
      counts[viewedUserId] = (counts[viewedUserId] || 0) + 1;
    });

    let mostViewedId = null;
    let maxViews = 0;
    for (const [id, count] of Object.entries(counts)) {
      if (count > maxViews) {
        maxViews = count;
        mostViewedId = id;
      }
    }

    return mostViewedId;
  } catch (err) {
    console.error(err);
    return null;
  }

};

export const calculateTopInteraction = async (userId) => {
  try {
    const scores = {};

    const connectionsQuery = query(connectionsRef, where("userID", "==", userId));
    const connectionsSnapshot = await getDocs(connectionsQuery);
    connectionsSnapshot.forEach(doc => {
      const { targetId } = doc.data();
      if (targetId) scores[targetId] = (scores[targetId] || 0) + 1;
    });

    const viewsQuery = query(viewsRef, where("viewerUserId", "==", userId));
    const viewsSnapshot = await getDocs(viewsQuery);
    viewsSnapshot.forEach(doc => {
      const { viewedUserId } = doc.data();
      if (viewedUserId) scores[viewedUserId] = (scores[viewedUserId] || 0) + 1;
    });

    let topId = null;
    let maxScore = 0;
    for (const [id, score] of Object.entries(scores)) {
      if (score > maxScore) {
        maxScore = score;
        topId = id;
      }
    }

    return topId || null;
  } catch (err) {
    console.error("Error en calculateTopInteraction:", err);
    return null;
  }
};

export const getUserById = async (userId) => {
  try {
    const docRef = doc(firestore, "users", userId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      return null;
    }
  } catch (err) {
    console.error(err);
    return null;
  }
};

export const sharePost = async (currentUser, post) => {
  try {
   const sharedPost = {
  type: "shared",
  userID: currentUser?.id || currentUser?.userID,
  userName: currentUser?.name || "Unknown",
  userEmail: currentUser?.email || "",
  timestamp: getCurrentTimestamp("LLL"),

  originalUserID: post?.userID || "",
  originalUserName: post?.userName || "Unknown",
  originalContent: post?.type === "shared" ? post.originalContent || "" : post?.status || "",
  originalImages: post?.type === "shared"
    ? post.originalImages || (post.originalImage ? [post.originalImage] : [])
    : Array.isArray(post.postImage)
    ? post.postImage
    : post.postImage
    ? [post.postImage]
    : [],
};

    await addDoc(collection(firestore, "posts"), sharedPost);
    
  } catch (error) {
    console.error("Error sharing post:", error);
  }
};