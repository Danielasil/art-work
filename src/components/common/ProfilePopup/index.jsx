import React, {useState, useEffect} from "react";
import { useNavigate } from "react-router-dom";
import { onLogout } from "../../../api/AuthApi";
import {getCurrentUser} from "../../../api/FirestoreAPI";
import "./index.scss";
import Button from '../Botton/index';
import DefaultAvatar from "../../../assets/DefaultAvatar.png";
import ReactDOM from "react-dom";

export default function ProfilePopup({ anchorRef, onClose }) {
  const navigate = useNavigate();
  const goToRoute = (route) => navigate(route);
  const [currentUser, setCurrentUser] = useState({});
  const [position, setPosition] = useState(null);

 
  useEffect(() => {
    const cleanup = getCurrentUser(setCurrentUser);
    return () => cleanup();
  }, []);

   useEffect(() => {
  if (!anchorRef?.current) return;

  const updatePosition = () => {
    const rect = anchorRef.current.getBoundingClientRect();
    setPosition({
      top: rect.bottom, 
      left: rect.left - 180 + rect.width,
    });
  };

  updatePosition();

  
  const resizeObserver = new ResizeObserver(updatePosition);
  resizeObserver.observe(anchorRef.current);

  let animationFrame;
  const tick = () => {
    updatePosition();
    animationFrame = requestAnimationFrame(tick);
  };
  tick();

  window.addEventListener("resize", updatePosition);

  return () => {
    resizeObserver.disconnect();
    window.removeEventListener("resize", updatePosition);
    cancelAnimationFrame(animationFrame);
  };
}, [anchorRef]);

useEffect(() => {
  function handleClickOutside(event) {
    if (
      anchorRef?.current &&
      !anchorRef.current.contains(event.target) &&
      !event.target.closest(".popup-card")
    ) {
      onClose();
    }
  }

  document.addEventListener("mousedown", handleClickOutside);
  return () => document.removeEventListener("mousedown", handleClickOutside);
}, [anchorRef, onClose]);

if (!position) return null;


  return ReactDOM.createPortal(
    <div
      className="popup-card"
      style={{
        position: "fixed",
        top: `${position.top}px`,
        left: `${position.left}px`,
        zIndex: 2000,
        
      }}
    >
      <div className="popup-profile-info" onClick={() => navigate("/profile")}>
        <div className="image-container">
          <img
            className="icon-avatar-popup"
            src={currentUser?.imageLink || DefaultAvatar}
          />
        </div>
        <div className="popup-user-data-profile">
          <div className="user-name-popup-profile">
            {currentUser?.name || "Usuario"}
          </div>
          <div className="user-headline-popup-profile">
            {currentUser?.headline || "No headline"}
          </div>
        </div>
      </div>

      <Button title="View Profile" onClick={() => goToRoute("/profile")} />
      <ul className="popup-options">
        <li className="popup-option" onClick={onLogout}>
          Logout
        </li>
      </ul>
    </div>,
    document.body
  );
}