import React, { useState, useEffect, useRef } from 'react';
import './index.scss';
import { IoImageOutline, IoImagesOutline } from "react-icons/io5";
import { AiOutlineClose } from "react-icons/ai";
import { PiSmileyStickerLight } from "react-icons/pi";
import EmojiPicker from 'emoji-picker-react';
import { Modal, Button, Progress } from 'antd';
import { getAuth } from "firebase/auth"; 

import { toast } from "react-toastify";

const CreatePostModalComponent = ({ 
  modalOpen, 
  setModalOpen,
  sendStatus, 
  status,
  setStatus,
  isEdit,
  uploadPostImage, 
  setPostImage,
}) => {

  const [postImageCreate, setPostImageCreate] = useState([]);
  const [progress, setProgress] = useState(0);
  const multipleFileInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const conicColors = { '0%': '#c5ccc2ff', '50%': '#93bbc1ff', '100%': '#d3dbd9ff' };

  // ✅ obtenemos el usuario actual
  const auth = getAuth();
  const user = auth.currentUser;


useEffect(() => {
  if (postImageCreate) {
    setPostImage(postImageCreate);
  } else {
    setPostImage(""); 
  }
}, [postImageCreate, setPostImage]);
  
useEffect(() => {
  if (modalOpen && !isEdit) {
    setPostImageCreate([]);
    setStatus("");
    setProgress(0);
    setShowEmojiPicker(false);
  }
}, [modalOpen, isEdit, setStatus]);

useEffect(() => {
    function handleClickOutside(event) {
      if (
        emojiPickerRef.current &&
        !emojiPickerRef.current.contains(event.target)
      ) {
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

 const handleRemoveImage = (index) => {
  setPostImageCreate((prev) => prev.filter((_, i) => i !== index));
};

  const handleAddImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleEmojiClick = (emojiData) => {
    setStatus((prev) => prev + emojiData.emoji);
  };
const handleAddMultipleImagesClick = () => {
  multipleFileInputRef.current?.click();
};

  return (
    <Modal
      title={<span className="title-div">Create a post</span>}
      centered
      open={modalOpen}
      onOk={() => {
        setModalOpen(false);
        setStatus("");
       setPostImageCreate([]);
      }}
      onCancel={() => {
        setModalOpen(false);
        setStatus("");
       setPostImageCreate([]);
      }}
      footer={[
        <Button
          className="custom-modal-button"
          keyñ="submit"
          onClick={() => {
          sendStatus(postImageCreate)}}
          disabled={!status.trim()}
        >
          Post
        </Button>
      ]}
    >

     <textarea
        placeholder="What do you want to talk about?"
        onChange={(e) => setStatus(e.target.value)}
        value={status}
        className="edit-post-input"
      />

      {showEmojiPicker && (
            <div
            ref={emojiPickerRef}
              style={{
                position: "absolute",
                bottom: "30px",
                left: "120px",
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
      
      <div className='preview-img-container'>
        {progress > 0 && progress < 100 && (
          <div className='upload-progress'>
            <Progress type='circle' percent={progress} 
            strokeColor={conicColors}/>
          </div>
        )}
<div
  className={`all-images-adedd-containter ${
    postImageCreate.length === 0 ? 'hidden' : ''
  }`}
>
  {postImageCreate.map((img, index) => (
    <div key={index} className='each-added-image-container'>
      <span
        className='remove-img-button'
        onClick={() => handleRemoveImage(index)}
      >
        <AiOutlineClose />
      </span>
      <img src={img} alt="post preview" className="preview-img" />
    </div>
  ))}
</div>
    

      
      </div>

  
      <div className='add-content-elements-row'>
        <label 
        onClick={handleAddImageClick} 
        style={{ cursor: "pointer" }}>
        <IoImageOutline
        className="add-picture-to-post" 
        size={25} />
        </label>

        <label>
          <IoImagesOutline
          onClick={handleAddMultipleImagesClick}
         className="add-picture-to-post" 
        size={23} /></label>

         <div
          onClick={() => 
          setShowEmojiPicker(!showEmojiPicker)}
          style={{ position: "relative" }}
        >
          <PiSmileyStickerLight
          className="add-picture-to-post" 
          size={25}
           />
          
        </div>
      </div>

<input
  ref={fileInputRef}
  id="single-image-input"
  type="file"
  hidden
  accept="image/*"
  onChange={async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      // ✅ pasamos user?.uid correctamente
      const urls = await uploadPostImage([file], setProgress, user?.uid);
      setPostImageCreate(urls);
    } catch (err) {
      console.error("Error uploading image:", err);
      toast.error("Error uploading image.");
    } finally {
      e.target.value = null;
    }
  }}
/>

<input
  ref={multipleFileInputRef}
  id="multiple-images-input"
  type="file"
  hidden
  accept="image/*"
  multiple
  onChange={async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    try {
      // ✅ también pasamos user?.uid
      const urls = await uploadPostImage(files, setProgress, user?.uid);
      setPostImageCreate(prev => [...prev, ...urls]);
    } catch (err) {
      console.error("Error uploading images:", err);
      toast.error("Error uploading images.");
    } finally {
      e.target.value = null;
    }
  }}
/>
    </Modal>
  );
};

export default CreatePostModalComponent;
