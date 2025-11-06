import React, { useEffect, useState, useRef } from 'react';
import LikeButton from '../LikeButton';
import { useNavigate } from 'react-router-dom';
import {
  getCurrentUser,
  getAllUsers,
  deletePost,
  getConnections,
} from "../../../api/FirestoreAPI";
import "./index.scss";
import DefaultAvatar from "../../../assets/DefaultAvatar.png";
import { IoIosMore } from "react-icons/io";
import MorePostPopup from '../MorePostPopup';
import { formatDistanceToNow } from "date-fns";
import { GoDotFill } from "react-icons/go";import { ImEarth } from "react-icons/im";
import ModalImagesGalery from '../ModalImagesGalery';

export default function PostsCard({ post, getEditData, fromProfile}) {
  let navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const user = allUsers.find(u => u.userID === post.userID);
  const [showPopup, setShowPopup] = useState(false);
  const popupRef = useRef(null);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  
  useEffect(() => {
    getCurrentUser(setCurrentUser);
    getAllUsers(setAllUsers);
  }, []);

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

  useEffect(() => {
    if (currentUser && post?.userID) {
      getConnections(currentUser.id, post.userID, (connected) => {
        setIsConnected(connected);
      });
    }
  }, [currentUser, post?.userID]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        setShowPopup(false);
      }
    }
    if (showPopup) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showPopup]);

 
  const formattedTime = post.timestamp
    ? formatDistanceToNow(
        post.timestamp.toDate ? post.timestamp.toDate() : new Date(post.timestamp),
        { addSuffix: true }
      )
    : "Unknown time";

  const imagesToShow =
  post.type === "shared"
    ? Array.isArray(post.originalImages)
      ? post.originalImages
      : post.originalImages
      ? [post.originalImages]
      : post.originalImage
      ? [post.originalImage]
      : []
    : Array.isArray(post.postImage)
    ? post.postImage
    : post.postImage
    ? [post.postImage]
    : [];

return (
  (!currentUser || 
    currentUser.userID === post.userID || 
    isConnected) && (

    <div className='posts-card'>
      <div className='row-header-post'>
        <div className="">
          <img 
            className="avatar-icon"
            src={allUsers.find((item) => item.userID === post.userID)?.imageLink || DefaultAvatar}
            onClick={() => navigate("/profile", {
                state: { id: post.userID, email: post.userEmail },
            })}
          />
        </div>

        <div className='header-post'>
          <div className='header-elements'>
            <span className='user-name'
              onClick={() => navigate("/profile", {
                state: { id: post.userID, email: post.userEmail },
              })}
            >
              {user?.name || "Unknown"}
            </span>
            <div className="headline-text">{user?.headline || "No headline yet."}</div>
            <div className='time-stamp-post'>
              <div className='headline-text'>{formattedTime}</div>
              <GoDotFill size={6}/>
              <ImEarth size={10}/>
            </div>
          </div>

          {showPopup && currentUser?.userID === post.userID && (
            <div ref={popupRef}>
              <MorePostPopup
                 getEditData={getEditData}
                 item={post}
                 deleteItem={deletePost}
                 type="post"
              />
            </div>
          )}

         {currentUser?.userID === post.userID && !fromProfile && (
  <div className='more-icon'>
    <IoIosMore size={20} onClick={() => setShowPopup(!showPopup)} />
  </div>
)}
        </div>
      </div>

      <div className='status'>{post.status}</div>

    
      

      {post.type === "shared" && (
        <div className="re-post-card">
          <div className='row-info-shared-post'>
            <div>{post.userName}</div> compartió una publicación de{" "}
            <div className='autor-name'>{post.originalUserName || "Unknown"}</div>
          </div>
          {post.originalContent && <p>{post.originalContent}</p>}
        </div>
      )}
{(() => {
        const imagesToShow =
          post.type === "shared"
            ? post.originalImages || (post.originalImage ? [post.originalImage] : [])
            : Array.isArray(post.postImage)
            ? post.postImage
            : post.postImage
            ? [post.postImage]
            : [];

        return imagesToShow.length > 0 && (
          <div
            onClick={() => setIsGalleryOpen(true)}
            className={`post-images-grid images-${imagesToShow.length}`}
          >
            {imagesToShow.slice(0, 4).map((img, index) => (
              <div key={index} className="grid-image-wrapper">
                <img src={img} alt={`post image ${index + 1}`} className="post-grid-image" />
                {index === 3 && imagesToShow.length > 4 && (
                  <div className="more-images-overlay">
                    +{imagesToShow.length - 4}
                  </div>
                )}
              </div>
            ))}
          </div>
        );
      })()}

      <LikeButton
        userID={currentUser?.userID}
        postId={post.id}
        currentUser={currentUser}
        allUsers={allUsers}
        post={post} 
      />
      <ModalImagesGalery
  isGalleryOpen={isGalleryOpen}
  setIsGalleryOpen={setIsGalleryOpen} 
  images={
    post.type === "shared"
      ? Array.isArray(post.originalImages)
        ? post.originalImages
        : post.originalImages
        ? [post.originalImages]
        : post.originalImage
        ? [post.originalImage]
        : []
      : Array.isArray(post.postImage)
      ? post.postImage
      : post.postImage
      ? [post.postImage]
      : []
  }
/>
    </div>
  )
)}