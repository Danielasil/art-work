import React, { useState, useEffect } from 'react';
import "../sass/ContactsComponent.scss";
import { useLocation } from "react-router-dom";
import { getCurrentUser, getAllUsers, deleteConnection } from "../api/FirestoreAPI";
import DefaultAvatar from "../assets/DefaultAvatar.png";
import ConectedAllUsersImg from "../assets/ConectedAllUsersImg.svg";
import { useNavigate } from "react-router-dom";
import ConnectedUser from "../assets/sounds/ConnectedUser.wav";

import { toast } from "react-toastify";

export default function ContactsComponent() {
  const location = useLocation();
  const navigate = useNavigate();
  const { connectedUsers = [] } = location.state || {};
  const [allUsers, setAllUsers] = useState([]);
  const [matchedUsers, setMatchedUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    getCurrentUser(setCurrentUser);
  }, []);

  useEffect(() => {
    getAllUsers((users) => {
      setAllUsers(users);
    });
  }, []);

  useEffect(() => {
    if (allUsers.length > 0 && connectedUsers.length > 0) {
      const matches = allUsers.filter((u) =>
        connectedUsers.some(
          (conn) => conn.targetId === u.id || conn.targetId === u.userID
        )
      );
      setMatchedUsers(matches);
    } else {
      setMatchedUsers([]);
    }
  }, [allUsers, connectedUsers]);

  const handleDeleteConnection = async (targetUserId) => {
    if (!currentUser) return;

    const audio = new Audio(ConnectedUser);
    audio.volume = 0.5;
    audio.play();

    try {
      await deleteConnection(currentUser.id, targetUserId);

      setMatchedUsers((prev) => prev.filter((u) => u.id !== targetUserId));

      toast.success("Connection deleted successfully!");
    } catch (err) {
      console.error("Error deleting connection:", err);
      toast.error("Failed to delete connection");
    }
  };
  return (
    <div>
      <div className="contacts-main">
        <div className='contacts-container'>
          {matchedUsers.length === 0 ? (
            <div className="no-contacts-for-delete-container">
              <img
                src={ConectedAllUsersImg}
                alt="No data img"
                className='no-data-to-see-img'
              />
              <p className='no-data-to-see-in-the-page'>
                There are no connected contacts to delete</p></div>
          ) : (
            matchedUsers.map((user) => (
              <div key={user.id || user.userID} className="contacts-row">
                <div className="main-info-contact">
                  <img
                    className="icon-info-contact"
                    src={user.imageLink || DefaultAvatar}
                    alt={user.name || "User profile"}
                  />
                  <div className="data-info-contact">
                    <span
                      className="name-user-contact-for-disconect"
                      onClick={() => navigate("/profile", {
                        state: { id: user.userID || user.id, email: user.email }
                      })}>
                      {user.name}</span>
                    <span className="headline-user-contact-for-disconect">
                      {user.headline || "No headline"}
                    </span>
                  </div>
                </div>

                <button
                  className="delete-connection-button"
                  onClick={() => handleDeleteConnection(user.id || user.userID)}
                >
                  Delete Connection
                </button>
              </div>
            ))
          )}
        </div>
        <div className="right-card-connections-main-container">

         
          <div className='right-card-info-container'>
            <div className='rigth-card-connections-title'>Network suggestions</div>

            <div className='rigth-card-connections-subtitle'>
            Review and update your connections periodically to keep your network relevant
            </div>
             <div className='rigth-card-connections-subtitle'>
              Connect with people aligned with your professional goals</div>
             <div className='rigth-card-connections-subtitle'>
             Prioritize quality over quantity: eliminate inactive or irrelevant contacts</div>


          </div>

          <div className='right-card-info-container'>
            <div className='rigth-card-connections-title'>
              About the delete action</div>


           

             <div className='rigth-card-connections-subtitle'>
              Deleting a contact is permanent</div> 
              <div className='rigth-card-connections-subtitle'>
              You won't be able to send messages or view their posts
              </div> 
           
               <div className='rigth-card-connections-subtitle'>
             Your deleted contacts will not receive any notifications </div> 
           


          </div>

        </div>
      </div>
    </div>
  );
}