import React, {useState, useEffect} from "react";
import { getCurrentUser } from "../api/FirestoreAPI";
import Topbar from "../components/common/Topbar/Topbar";
import { Profile } from "../pages/Profile";
import { useLocation } from "react-router-dom";

export default function ProfileLayout() {
    const [currentUser, setCurrentUser] = useState({});
      const location = useLocation();

    
   useEffect(() => {
  const cleanup = getCurrentUser(setCurrentUser);

  return () => {
    cleanup();
  };
}, []);
    return (
        <div>
            <Topbar/>
            <Profile 
            currentUser={currentUser}
             key={location.state?.email || currentUser?.email}/>
        </div>
    )
}