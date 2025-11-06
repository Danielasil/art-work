import React, { useState, useEffect, useRef } from "react";
import "../sass/ArticleComponent.scss";
import { IoImageOutline } from "react-icons/io5";
import BannerUploadModal from "./common/BannerUploadModal";

import { postStatus } from "../api/FirestoreAPI";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

export default function ArticleComponent() {
  const [modalBannerOpen, setModalBannerOpen] = useState(false);
  const [bannerImage, setBannerImage] = useState(null);
  const [status, setStatus] = useState("");
  const [title, setTitle] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();


  const handlePostArticle = async () => {
  const storedUser = currentUser || JSON.parse(localStorage.getItem("currentUser"));
  if (!storedUser) {
    toast.error("User not loaded yet. Please log in again.");
    return;
  }

  if (!title.trim() && !status.trim()) {
    return toast.error("Please add a title and some content.");
  }

  if (!title.trim()) {
    return toast.error("Please add a title.");
  }

  if (!status.trim()) {
    return toast.error("Please write something in the article.");
  }

  const cleanBannerImage = Array.isArray(bannerImage)
    ? bannerImage[0]
    : bannerImage || null;

  const postObject = {
    type: "article",
    title: title.trim(),
    content: status.trim(),
    bannerImage: cleanBannerImage,
    userID: storedUser.userID || storedUser.uid,
    authorName: storedUser.name || "Anonymous",
    authorImage: storedUser.imageLink || "",
    timestamp: new Date().toISOString(),
  };

  try {
    await postStatus(postObject);
    toast.success("Your article has been published!");
    setTitle("");
    setStatus("");
    setBannerImage(null);
    navigate("/home");
  } catch (err) {
    console.error(err);
    toast.error("Failed to publish article.");
  }
};
  
  return (
    <div className="post-article-container">
      <div className="article-container">
        <div
          className="article-banner"
          onClick={() => setModalBannerOpen(true)}
        >
          {bannerImage ? (
            <div
              className="space-banner-preview"
             style={{
  backgroundImage: Array.isArray(bannerImage)
    ? `url(${bannerImage[0]})`
    : bannerImage
    ? `url(${bannerImage})`
    : "none",
}}
            ></div>
          ) : (
            <div className="containter-banner-text-and-icon">
              <IoImageOutline className="banner-icon" size={50} />
              Upload Banner Image
              </div>
          )}
        </div>

        <div className="article-title-container">
          <input
            className="article-title-input"
            placeholder="Article Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="editor-container-article">
          <textarea
            placeholder="Write an article to share your ideas..."
            onChange={(e) => setStatus(e.target.value)}
            value={status}
            className="edit-article-input"
          />
        </div>

        <BannerUploadModal
          modalBannerOpen={modalBannerOpen}
          setModalBannerOpen={setModalBannerOpen}
          setBannerImage={setBannerImage}
        />

        <div className="footer-button-post-article-container">
          <button className="post-article-btn" 
          onClick={handlePostArticle}>
            Post article
          </button>
        </div>
      </div>
    </div>
  );
}