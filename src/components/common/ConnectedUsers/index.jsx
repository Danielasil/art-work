import React, { useEffect, useState } from "react";
import { getConnections } from "../../../api/FirestoreAPI";
import DefaultAvatar from "../../../assets/DefaultAvatar.png";
import ConnectedUser from "../../../assets/sounds/ConnectedUser.wav";
import { useNavigate } from "react-router-dom";
import "./index.scss";

export default function ConnectedUsers({
  user, 
  getCurrentUser, 
  currentUser}) {
  
  const [isConnected, setIsConnected] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser && user?.userID) {
      getConnections(currentUser.id, user.userID, setIsConnected);
    }
  }, [currentUser, user?.userID]);

  const handleConnect = () => {
    const audio = new Audio(ConnectedUser);
    audio.volume = 0.5; 
    audio.play();
    getCurrentUser(user.id);
  };

  return (
    isConnected ? (<></>) : (
      <div className="card-user-connection">
        <div className="image-box-solid-color">
          <img className="profile-icon-connections-card-image"
          src={user?.imageLink || DefaultAvatar}
          alt={user?.name || "User profile"}/>
        </div>

        <div className="name-headline-connect-buton-container">
          <span className="card-user-connection-name" 
              onClick={() => navigate("/profile", {
              state: { id: user.userID, email: user.email }
              })}>{user.name}</span>
          <span className="card-user-connection-headline">
            {user.headline && user.headline.trim() ? user.headline : "No headline"}
          </span>
    
        </div>
        
        <button 
    className="button-to-connect"
     onClick={(e) => {
            e.stopPropagation(); 
            handleConnect();
          }}>
        <div className="text-button-to-connect">Conect</div></button>
    </div>
    ) 
    
  );
}