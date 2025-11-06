import React, { useState, useEffect, useRef } from 'react';
import { auth } from "../../../firebaseConfig";
import { getAuth } from "firebase/auth";

import './index.scss';
import EmojiPicker from 'emoji-picker-react';
import { PiSmileyStickerLight } from "react-icons/pi";
import { Modal, Button, Progress } from "antd";
import { toast } from "react-toastify";
import { AiOutlineClose } from "react-icons/ai";
import { IoImageOutline, IoImagesOutline } from "react-icons/io5";

const EditPostModalComponent = ({
  modalEditPostOpen,
  setModalEditPostOpen,
  post,
  status,
  setStatus,
  updateStatus,
  uploadPostImage,
  setPostImage,
  type = "post",
}) => {
  const [postImageEdit, setPostImageEdit] = useState([]);
  const [progress, setProgress] = useState(0);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const emojiPickerRef = useRef(null);
  const multipleFileInputRef = useRef(null);
  const [articleTitle, setArticleTitle] = useState(post?.title || "");
  const [bannerImage, setBannerImage] = useState(post?.bannerImage || null);
  const [postImagesEdit, setPostImagesEdit] = useState([]);
  const singleFileInputRef = useRef(null);

  const auth = getAuth();
  const user = auth.currentUser;

  const handleEmojiClick = (emojiData) => {
    setStatus((prev) => prev + emojiData.emoji);
  };

  useEffect(() => {
    if (modalEditPostOpen && post) {
      setStatus(post.status || post.content || "");
      setPostImagesEdit(
        post.postImage
          ? Array.isArray(post.postImage)
            ? post.postImage
            : [post.postImage]
          : []
      );
    }
  }, [modalEditPostOpen, post]);

  const handleSingleFileClick = () => {
    if (!singleFileInputRef.current) return;
    singleFileInputRef.current.click();
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
    }
    if (showEmojiPicker) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showEmojiPicker]);

  useEffect(() => {
    if (postImageEdit.length > 0) {
      setPostImage(postImageEdit);
    } else {
      setPostImage([]);
    }
  }, [postImageEdit, setPostImage]);

  useEffect(() => {
    if (modalEditPostOpen && post) {
      setStatus(post.status || post.content || "");
      setArticleTitle(post.title || "");
      setPostImageEdit(
        Array.isArray(post.postImage)
          ? post.postImage
          : post.postImage
          ? [post.postImage]
          : []
      );

      const cleanBanner = Array.isArray(post.bannerImage)
        ? post.bannerImage[0]
        : post.bannerImage || null;
      setBannerImage(cleanBanner);
      setProgress(0);
    }
  }, [modalEditPostOpen, post]);

  const handleRemoveImage = (index) => {
    setPostImageEdit((prev) => prev.filter((_, i) => i !== index));
  };

  const handleClose = () => {
    setModalEditPostOpen(false);
    setPostImageEdit([]);
    setStatus("");
    setProgress(0);
  };

  const handleUpdate = async () => {
    try {
      if (type === "article") {
        await updateStatus(postImageEdit, type, status, articleTitle, bannerImage);
      } else {
        await updateStatus(postImageEdit, type, status, articleTitle);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to update content.");
    } finally {
      setModalEditPostOpen(false);
      setStatus("");
      setArticleTitle("");
      setPostImageEdit([]);
      setBannerImage(null);
    }
  };

  return (
    <Modal
      title={
      <span className="title-div">
      {type === "article" ? "Editing article" : "Editing post"}
      </span>}
      centered
      open={modalEditPostOpen}
      onOk={() => updateStatus(post, postImageEdit, type)}
      onCancel={handleClose}
      footer={[
       <Button
      className="custom-modal-button"
      key="submit"
      onClick={handleUpdate}
      disabled={!status?.trim()}

    >
      Update
    </Button>
      ]}
    >
 {type === "article" && (
  <>
    {bannerImage ? (
      <div className="preview-container-banner">
        <span
          className="remove-img-button"
          onClick={() => setBannerImage(null)}
        >
          <AiOutlineClose />
        </span>

        <div
            className={`banner-image-view-article-card ${
    bannerImage ? "has-image" : "no-image"
  }`}
 style={{
  backgroundImage: Array.isArray(bannerImage)
    ? `url(${bannerImage[0]})`
    : bannerImage
    ? `url(${bannerImage})`
    : "none",
}}
        />
      </div>
    ) : (
      <button
        className="upload-banner-btn"
        onClick={() =>
          document.getElementById("banner-upload-input").click()
        }
      >
        <IoImageOutline className="add-picture-to-post" size={25} />

      </button>
    )}

    <input
      id="banner-upload-input"
      type="file"
      hidden
      accept="image/*"
      onChange={(e) => {
        const file = e.target.files[0];
        if (file) {
      
          const reader = new FileReader();
          reader.onload = () => setBannerImage(reader.result);
          reader.readAsDataURL(file);
        }
      }}
    />

    <textarea
      placeholder="Edit the title of your article"
      onChange={(e) => setArticleTitle(e.target.value)}
      value={articleTitle}
      className="edit-article-title"
    />

    <textarea
      placeholder="Edit your article content..."
      onChange={(e) => setStatus(e.target.value)}
      value={status}
      className="edit-post-input"
    />
  </>
)}

{type === "post" && (
  <>
    <textarea
      placeholder="What do you want to talk about?"
      onChange={(e) => setStatus(e.target.value)}
      value={status}
      className="edit-post-input"
    />

    <div className="preview-img-container">
      {progress > 0 && progress < 100 && (
        <div className="upload-progress">
          <Progress type="circle" percent={progress} />
        </div>
      )}

      <div className={`all-images-adedd-edit-containter ${postImageEdit.length === 0 ? 'hidden' : ''}`}>
        
        {postImageEdit.map((img, index) => (
          <div key={index} className="added-image-container">
            <span className="remove-img-button" onClick={() => handleRemoveImage(index)}>
              <AiOutlineClose />
            </span>
            <img src={img} alt="post preview" className="preview-img" />
          </div>
        ))}
      </div>
    </div>

    <div className="add-content-elements-row">
     
     
     <IoImageOutline
  className="add-picture-to-post"
  size={25}
  style={{ cursor: "pointer" }}
  onClick={handleSingleFileClick}
/>
     

      <IoImagesOutline
  className="add-picture-to-post"
  size={23}
  style={{ cursor: "pointer" }}
  onClick={() => multipleFileInputRef.current.click()}
/>

      <div onClick={() => setShowEmojiPicker(!showEmojiPicker)} style={{ position: "relative" }}>
        <PiSmileyStickerLight className="add-picture-to-post" size={25} />
        {showEmojiPicker && modalEditPostOpen && (
          <div
            ref={emojiPickerRef}
            style={{
              position: "absolute",
              bottom: "30px",
              left: "0px",
              zIndex: 2000,
              transform: "scale(0.7)",
              transformOrigin: "bottom left",
            }}
            className="emoji-picker-wrapper"
          >
            <EmojiPicker
              onEmojiClick={handleEmojiClick}
              width={250}
              height={350}
              style={{
                borderRadius: "10px",
                boxShadow: "0 4px 6px rgba(165, 165, 165, 0.4)",
              }}
            />
          </div>
        )}
      </div>
    </div>
  </>
)}
      <input
        id="edit-pic-upload"
        ref={singleFileInputRef}
        type="file"
        accept="image/*"
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          opacity: 0,
        }}
        onChange={async (e) => {
          const file = e.target.files[0];
          if (!file) return;

          try {
          
            const urls = await uploadPostImage([file], setProgress, user?.uid);
            setPostImageEdit((prev) => [...prev, ...urls]);
          } catch (err) {
            console.error("Error uploading image:", err);
          } finally {
            e.target.value = null;
          }
        }}
      />

   
      <input
        id="edit-multiple-upload"
        ref={multipleFileInputRef}
        type="file"
        accept="image/*"
        multiple
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          opacity: 0,
        }}
        onChange={async (e) => {
          const files = Array.from(e.target.files);
          if (!files.length) return;

          try {
          
            const urls = await uploadPostImage(files, setProgress, user?.uid);
            setPostImageEdit((prev) => [...prev, ...urls]);
          } catch (err) {
            console.error("Error uploading images:", err);
          } finally {
            e.target.value = null;
          }
        }}
      />

    </Modal>
  );
};

export default EditPostModalComponent;