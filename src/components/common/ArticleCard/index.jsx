import React, { useEffect, useState, useRef } from "react";
import "./index.scss";

import { formatDistanceToNow } from "date-fns";
import MorePostPopup from '../MorePostPopup';
import { IoIosMore } from "react-icons/io";
import {deletePost} from "../../../api/FirestoreAPI";
import ModalImagesGalery from "../ModalImagesGalery";

export default function ArticleCard({ article, post, getEditData, fromProfile }) {

  const [showPopup, setShowPopup] = useState(false);
  const popupRef = useRef(null);
  const { title, content, bannerImage, authorName, authorImage, timestamp } = article;
  const storedUser = JSON.parse(localStorage.getItem("currentUser"));
  const isMyArticle = storedUser && article.userID === storedUser.userID;
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const formattedDate = (() => {
    try {
      if (timestamp?.toDate) {
        return formatDistanceToNow(timestamp.toDate(), { addSuffix: true });
      } else if (typeof timestamp === "string" || typeof timestamp === "number") {
        return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
      } else {
        return "Some time ago";
      }
    } catch (e) {
      console.error("Error formatting date:", e);
      return "";
    }
  })();
  
  useEffect(() => {
      function handleClickOutside(event) {
        if (popupRef.current && !popupRef.current.contains(event.target)) {
          setShowPopup(false);
        }
      }
      if (showPopup) {
        document.addEventListener("mousedown", handleClickOutside);
      }
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
  }, [showPopup]);

  return (
    <div className="article-card">
        {isMyArticle && !fromProfile &&(
  <div className="more-options-article">
    <IoIosMore 
      size={20} 
      onClick={() => setShowPopup(!showPopup)}
    />
    {showPopup && (
      <div ref={popupRef}>
        <MorePostPopup
          getEditData={getEditData}
          item={article}
          deleteItem={deletePost}
          type="article"
        />
      </div>
    )}
  </div>
)}
        
       {Array.isArray(bannerImage) && bannerImage.length > 0 ? (
        <div
  className={`banner-image-view-article-card ${bannerImage ? "has-image" : "no-image"}`}
  style={bannerImage ? { backgroundImage: `url(${bannerImage})` } : {}}
  onClick={bannerImage ? () => setIsGalleryOpen(true) : undefined}
/>
      ) : bannerImage && typeof bannerImage === "string" ? (
        <div
          className="banner-image-view-article-card has-image"
          style={{
            backgroundImage: `url(${bannerImage})`,
          }}
          onClick={() => setIsGalleryOpen(true)}
        />
      ) : (
        <div className="banner-image-view-article-card no-image" />
      )}
      
       <div className="article-content">
    
        <span className="article-title">{title}</span>
        <div className="status-article">{content}</div>
      </div>

      <div className="article-autor">
        <div className="row-img-and-author">
            <div className="author-info">
       
          
        <div className="name-and-date-container">
            {/*authorImage ? (
            <img
              src={authorImage}
              alt={authorName}
              className="author-avatar"
            />
          ) : null*/}
           <div className="author-name"> 
            <div>Author:</div>  
            <span>{authorName}</span>
           </div>
           <span className="article-date">
            {formattedDate}</span>
  
        </div>
              </div>
       
        </div>
  
         </div>

        <ModalImagesGalery
  isGalleryOpen={isGalleryOpen}
  setIsGalleryOpen={setIsGalleryOpen}
  images={bannerImage ? [bannerImage] : []}
/>
    </div>
  );
}