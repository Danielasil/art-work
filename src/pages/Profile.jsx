import React, {useEffect, useState} from "react";
import ProfileComponent from "../components/ProfileComponent";
import { onAuthStateChanged } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebaseConfig";
import Loader from "../components/common/Loader/Loader";

export const Profile = ({ currentUser }) => {
  const [loading, setLoading] = useState(true);
  let navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;
    const unsubscribe = onAuthStateChanged(auth, (res) => {
      if (!res?.accessToken) {
        navigate("/");
      } else if (isMounted) { 
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [navigate]);

  return loading ? <Loader /> : <ProfileComponent currentUser={currentUser} />;
}
