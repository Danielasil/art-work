import React,{ useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom";
import DefaultAvatar from "../../../assets/DefaultAvatar.png";
import "../Topbar/index.scss";

export default function SearchResultsCard({ 
    anchorRef, 
    filteredUsers, 
    openUser, 
    searchInput 
}) {
  
   const [position, setPosition] = useState({ top: 0, left: 0, width: 0 });

  useEffect(() => {
  function updatePosition() {
    if (anchorRef?.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom,
        left: rect.left,
        width: rect.width,
      });
    }
  }

  updatePosition();
  window.addEventListener("resize", updatePosition);
  window.addEventListener("scroll", updatePosition);

  return () => {
    window.removeEventListener("resize", updatePosition);
    window.removeEventListener("scroll", updatePosition);
  };
}, [anchorRef]);

  if (!searchInput || searchInput.length === 0) return null;

  return ReactDOM.createPortal(
  
    <div className="search-results" 
        style={{
        position: "fixed",
        top: `${position.top}px`,
        left: `${position.left}px`,
        width: `${position.width}px`,
        zIndex: 9999,
      }}>

      {filteredUsers.length === 0 ? (
        <div className="result-info-row">No results found</div>
      ) : (
        filteredUsers.map((user) => (
          <div className="result-info-row" 
          key={user.id} 
          onClick={() => openUser(user)}>
            
            <img
              className="search-result-user-img"
              src={user.imageLink || DefaultAvatar}
              alt="User avatar"
            />
            <div>
              <div className="search-result-user-name">
                {user.name}</div>
              <div className="search-result-user-headline">
                {user.headline || "No headline"}</div>
            </div>
          </div>
        ))
      )}
    </div>
    ,
    document.body
  );
}