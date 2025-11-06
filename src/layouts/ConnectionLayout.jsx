import React, {useState, useEffect} from "react";
import Connections from "../pages/Connections";
import { getCurrentUser } from "../api/FirestoreAPI";
import Topbar from "../components/common/Topbar/Topbar";

export default function ConnectionLayout() {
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
            <Connections currentUser={currentUser}/>
        </div>
    )
}