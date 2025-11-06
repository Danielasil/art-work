import React, { useState, useEffect } from "react";
import {
  postStatus,
  getStatus,
  getCurrentUser,
  getAllUsers,
  updatePost,
  updateArticle,
  getAllConnections,
  getProfileViews,
  addProfileView,
  sharePost,
} from "../../../api/FirestoreAPI";

import { getCurrentTimestamp } from "../../../helpers/useMoment";
import CreatePostModalComponent from "../ModalCreatePost";
import PostsCard from "../PostsCard";
import { getUniqueID } from "../../../helpers/getUniqueId";
import './index.scss';
import DefaultAvatar from "../../../assets/DefaultAvatar.png";
import { LiaPenSolid } from "react-icons/lia";
import { toast } from "react-toastify";
import { AiOutlinePlayCircle, AiOutlineCamera } from "react-icons/ai";
import { RiSparkling2Line } from "react-icons/ri";
import { useNavigate } from "react-router-dom";
import NoPostToSeeImg from "../../../assets/NoPostToSeeImg.svg";
import EditPostModalComponent from "../EditPostModal";
import { uploadPostImage } from "../../../api/ImageUpload";
import ModalWriteArticle from "../ModalWriteArticle";
import ArticleCard from "../ArticleCard";

export default function PostStatus({ currentUser: initialUser }) {

  let navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(initialUser || null);
  const [allUsers, setAllUsers] = useState([]);
  const [allStatuses, setAllStatuses] = useState([]);
  const [status, setStatus] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [modalEditPostOpen, setModalEditPostOpen] = useState(false);
  const [modalWriteArticleOpen, setModalWriteArticleOpen] = useState(false);
  const userEmail = localStorage.getItem("userEmail");
  const [isEdit, setIsEdit] = useState(false);
  const [currentPost, setCurrentPost] = useState({});
  const [connections, setConnections] = useState([]);

  const [profileViews, setProfileViews] = useState(0);
  const [postImage, setPostImage] = useState("");
  const [type, setType] = useState("post");
 
 useEffect(() => {
  window.scrollTo({ top: 0, behavior: "smooth" });
}, []);

  useEffect(() => {
    getCurrentUser(setCurrentUser);
    getAllUsers(setAllUsers);
  }, []);

  useEffect(() => {
  const unsubscribe = getStatus((fetchedStatuses) => {
    const normalized = fetchedStatuses.map((item) => ({
      ...item,
      bannerImage: Array.isArray(item.bannerImage)
        ? item.bannerImage[0]
        : item.bannerImage || null
    }));
    setAllStatuses(normalized);
  });
  return () => unsubscribe();
}, []);

  useEffect(() => {
    if (currentUser?.id) {
      addProfileView(currentUser.id, currentUser.id);
      getProfileViews(currentUser.id, setProfileViews);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser?.id) {
      getAllConnections(currentUser.id, setConnections);
    }
  }, [currentUser]);

  const sendStatus = async () => {
    if (!currentUser) return;

    const userIdToSend = currentUser.id || currentUser.userID;
    const object = {
      status,
      timestamp: getCurrentTimestamp("LLL"),
      userEmail,
      userName: currentUser.name,
      postID: getUniqueID(),
      userID: userIdToSend,
      postImage: postImage,
    };

    try {
      await postStatus(object);
      toast.success("Post has been added successfully!");
      setModalOpen(false);
      setStatus("");
      setIsEdit(false);
    } catch (error) {
      toast.error("Failed to post.");
      console.error(error);
    }
  };

 const handleEditArticle = (updatedArticle, itemType) => {
  setCurrentPost(updatedArticle);
  setStatus(updatedArticle.status || updatedArticle.content || "");
  setType(itemType);
  setModalEditPostOpen(true);
};


 const getEditData = (item, type) => {
  setCurrentPost(item); 
  setStatus(item.status || item.content || "");
  setType(type);   
  setModalEditPostOpen(true);
};

const updateStatus = async (postImageEdit, type, newContent, newTitle, newBanner) => {
  try {
    let updatedArticle;
    if (type === "article") {
      await updateArticle(
  currentPost.id,
  newTitle,
  newContent,
  newBanner ?? (Array.isArray(postImageEdit) ? postImageEdit[0] : postImageEdit)
);

      updatedArticle = {
  ...currentPost,
  title: newTitle,
  content: newContent,
  bannerImage: newBanner ?? (Array.isArray(postImageEdit) ? postImageEdit[0] : postImageEdit)
};

      setAllStatuses(prevStatuses =>
        prevStatuses.map(item =>
          item.id === currentPost.id ? updatedArticle : item
        )
      );

      toast.success("Article updated!");
    } else {
      await updatePost(currentPost.id, newContent, postImageEdit);

      updatedArticle = {
        ...currentPost,
        status: newContent,
        postImage: postImageEdit,
      };

      setAllStatuses(prevStatuses =>
        prevStatuses.map(item =>
          item.id === currentPost.id ? updatedArticle : item
        )
      );

      toast.success("Post updated!");
    }

    return updatedArticle;
    
  } catch (err) {
    console.error("Error updating content:", err);
    toast.error("Failed to update content.");
    return null;
  }
};
  const visiblePosts = allStatuses.filter((post) => {
  if (!currentUser) return false;
  const postUserId = post.userID || post.authorId;
  if (postUserId === currentUser.id || postUserId === currentUser.userID) return true;
  return connections.some((conn) => conn.targetId === postUserId);
  });

   useEffect(() => {
  if (currentUser?.id) {
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
  }
}, [currentUser]);

  return <div>

    <div className="post-container">
      <aside className="left">

        <div className="bg-box">
          <img className="profile-space-avatar-icon"
            src={allUsers.find((item) => item.id === currentUser?.id)?.imageLink || DefaultAvatar}
            onClick={() => navigate("/profile", {
              state: { id: currentUser?.id, email: currentUser?.email },
            })}
          />

        </div>

        <div className="left-all-info-container">
          <div className="main-info-lef-card-container">

            <div className="profile-left-card-playfair-user-name">
              {currentUser?.name}</div>

            <div className="profile-left-card-user-headline">
              {currentUser?.headline?.trim() 
              ? currentUser.headline : <>No headline</>}</div>
          </div>

          <div className="main-info-lef-card-container">
            <div className="profile-left-card-user-name">
              {currentUser?.company}</div>

            <div className="profile-left-card-user-headline">
              {currentUser?.college}</div>

            
          </div>
<div className="main-info-lef-card-container">
  {currentUser?.industry?.trim() && (
    <>
      <div className="profile-left-card-user-name">Industry</div>
      <div className="profile-left-card-user-headline">
        {currentUser.industry}
      </div>
    </>
  )}
</div>
              

          <div className="main-info-lef-card-container">

            {currentUser?.website?.trim() && (
              <div className="profile-left-link-space">
                <div className="profile-left-card-user-name">Main Link</div>

                <a
                  href={currentUser.website}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <div className="profile-left-card-web-site">
                    {currentUser.website.length > 20
                      ? `${currentUser.website.slice(0, 20)}...`
                      : currentUser.website}
                  </div>
                </a>
              </div>
            )}
          </div>

          
          </div>

      </aside>

      <main className="center">
        <div className="card-new-post">

          <div className="profile-and-post">
            <div className="">
              <img
                className="avatar-icon"
                src={allUsers.find((item) => item.id === currentUser?.id)?.imageLink || DefaultAvatar}
                onClick={() => navigate("/profile", {
                  state: { id: currentUser?.id, email: currentUser?.email },
                })}
              />
            </div>
            <p
              className="post-space"
              onClick={() => {
                setModalOpen(true);
                setIsEdit(false);
              }}
            >Create post</p>
          </div>
          <div className="buttons-for-post">

            <div
              onClick={() => {
                navigate("/article");
              }}
              className="button-post">
              <RiSparkling2Line></RiSparkling2Line>
              <LiaPenSolid size={20} />
              Write an article to share your ideas, thoughts and projects
              <RiSparkling2Line></RiSparkling2Line>
            </div>

          </div>

        </div>

       <div className="post-list">
  {visiblePosts.length === 0 ? (
    connections.length === 0 ? (
      <div className="posts-card-no-data">
        <img
          src={NoPostToSeeImg}
          alt="No data img"
          className="no-data-to-see-img"
        />
        <p className="no-data-to-see-in-the-page">
          You don't follow anyone yet<br />
          Connect with other users to see their posts
        </p>
      </div>
    ) : (
      <div className="posts-card-no-data">
        <img
          src={NoPostToSeeImg}
          alt="No data img"
          className="no-data-to-see-img"
        />
        <p className="no-data-to-see-in-the-page">
          No posts yet <br />
          Be the first to share something!
        </p>
      </div>
    )
  ) : (
    [...visiblePosts]
      .sort((a, b) => {
        const aTime = a.timestamp?.toMillis
          ? a.timestamp.toMillis()
          : new Date(a.timestamp).getTime();
        const bTime = b.timestamp?.toMillis
          ? b.timestamp.toMillis()
          : new Date(b.timestamp).getTime();
        return bTime - aTime;
      })
      .map((post) => {
        if (post.type === "article") {
          return (
            <ArticleCard
              key={post.postID || post.id}
              article={post}
              author={allUsers.find(
                (u) => u.id === post.userID || u.id === post.authorId
              )}
              getEditData={handleEditArticle}
            />
          );
        } else {
          return (
            <PostsCard
              key={post.postID || post.id}
              post={post}
              allUsers={allUsers}
              getEditData={getEditData}
            />
          );
        }
      })
  )}
</div>
      </main>
    </div>
    <ModalWriteArticle
      modalWriteArticleOpen={modalWriteArticleOpen}
      setModalWriteArticleOpen={setModalWriteArticleOpen}
    />
    <CreatePostModalComponent
      setStatus={setStatus}
      modalOpen={modalOpen}
      setModalOpen={setModalOpen}
      status={status}
      sendStatus={sendStatus}
      isEdit={isEdit}
      updateStatus={updateStatus}

      setPostImage={setPostImage}
      postImage={postImage}
      post={currentPost}
      uploadPostImage={uploadPostImage}

    />
    <EditPostModalComponent
      modalEditPostOpen={modalEditPostOpen}
      setModalEditPostOpen={setModalEditPostOpen}
      setStatus={setStatus}
      status={status}
      updateStatus={updateStatus}
      type={type}
      setPostImage={setPostImage}
      postImage={postImage}
      post={currentPost}
      uploadPostImage={uploadPostImage}
      getEditData={handleEditArticle}/>
  </div>
}