import React, { useEffect, useState } from "react";
import "./index.scss";
import { AiOutlineHeart , AiFillHeart, AiOutlineComment} from 'react-icons/ai';
import { getLikesByUser, likePost, postComment, getComments, sharePost } from "../../../api/FirestoreAPI";
import { getCurrentTimestamp } from "../../../helpers/useMoment";
import { useNavigate } from 'react-router-dom';
import DefaultAvatar from "../../../assets/DefaultAvatar.png";
import { FaRegShareFromSquare } from "react-icons/fa6";

export default function LikeButton({ 
  userID, 
  postId, 
  currentUser,
  allUsers, 
  post,

}) {
 

  const [likeCount, setLikeCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [showCommentBox, setShowCommentBox] = useState(false);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState([]);
  const navigate = useNavigate();
  

  const handleLike = () => {
    likePost(userID, postId, liked);
  };

  const getComment = (event) => setComment(event.target.value);

  const addComment = () => {
     postComment(
    postId,
    comment,
    getCurrentTimestamp('LLL'),
    currentUser.id 
  );

  setComment('');
  getComments(postId, setComments);
};

  useEffect(() => {
    getLikesByUser(userID, postId, setLiked, setLikeCount);
    getComments(postId, setComments);
  }, [userID, postId]);

  const handleShare = async () => {
 
  try {
    await sharePost(currentUser, post);

  } catch (err) {
    (err);
  }
};
  return (
    <div className="like-container">
      <div className="like-count-style">{likeCount} People Like this Post</div>
      <div><hr className="hr-line"/></div>

     <div className="like-comment">
  <div className="likes-comment-inner" onClick={handleLike}>
    {liked ? <AiFillHeart size={20} color="red" /> : <AiOutlineHeart size={20} />}
    <div>Like</div>
  </div>

  <div
    className="likes-comment-inner"
    onClick={() => setShowCommentBox(!showCommentBox)}
  >
    <AiOutlineComment size={20} 
    color="rgba(0, 0, 0, 0.67)" />
    <div className={showCommentBox ? "active-comment" : ""}>Comment</div>
  </div>

  <div
    className="likes-comment-inner"
    onClick={handleShare}
  >
    <FaRegShareFromSquare size={20} color="rgba(0, 0, 0, 0.67)" />
    <div className={showCommentBox ? "active-share" : ""}>Share</div>
  </div>
</div>

      {showCommentBox && (
        <>
          <input
            onChange={getComment}
            placeholder="Add a Comment"
            className="comment-input"
            name="comment"
            value={comment}
          />
          <button className="add-comment-btn" onClick={addComment}>
            Add Comment
          </button>

          {comments.length > 0 &&
            comments.map((commentItem) => {
             const user = commentItem.userID
    ? allUsers.find(u => u.userID === commentItem.userID)
    : null;

  const userName = user?.name || commentItem.name || "Unknown";
  const userHeadline = user?.headline || commentItem.headline || "";
  const userAvatar = user?.imageLink || DefaultAvatar;

              return (
                <div className="all-comments" key={commentItem.id}>
                  <div className="name-and-headline-comment">
                    <span className="name">
                        
                      <div
                      
                        className="name-user-link"
                        onClick={() =>
                          navigate("/profile", {
                            state: { id: commentItem.userID, email: user?.email },
                          })
                        }
                      >
                        <img className="icon-avatar-comment" src={userAvatar} />
                        <div className="user-and-headline-container">
                            <div className="text-name-user-link">{userName}</div>
                        <span className="headline-comment">{userHeadline}</span>
                        </div>  
                        
                      </div>
                      <div className="timestamp">{commentItem.timeStamp}</div>
                    </span>
                    
                  </div>
                  <div className="comment-and-timestamp">
                    <div className="comment">{commentItem.comment}</div>
                  </div>
                </div>
              );
            })}
        </>
      )}
    </div>
  );
}