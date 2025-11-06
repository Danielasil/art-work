import React, {useState, useEffect} from "react";
import Home from "../pages/home";
import { getCurrentUser } from "../api/FirestoreAPI";
import Topbar from "../components/common/Topbar/Topbar";

export default function HomeLayout() {
    const [currentUser, setCurrentUser] = useState({});
    
    useEffect(() => {
    const cleanup = getCurrentUser(setCurrentUser);

  return () => {
    cleanup();
  };
}, []);
    return (
        <div>
            <Topbar/>
            <Home currentUser={currentUser}/>
        </div>
    )
}