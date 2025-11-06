import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import "./index.scss";
import PostsCard from "../PostsCard";
import DefaultAvatar from "../../../assets/DefaultAvatar.png";
import {
  getStatus,
  editProfile,
  getSingleUser,
  getProfileViews,
  addProfileView,
  getSingleStatus,
  calculateTopInteraction,
  getMostViewedProfile,
  updateArticle, updatePost,
  getUserById
} from "../../../api/FirestoreAPI";
import { uploadImage as uploadImageAPI } from "../../../api/ImageUpload";
import { toast } from "react-toastify";
import { BiPencil } from 'react-icons/bi';
import { LuLink } from 'react-icons/lu';
import NoPostToSeeImg from "../../../assets/NoPostToSeeImg.svg";
import StarTipsSymbol from "../../../assets/StarTipsSymbol.svg";

import { useNavigate } from "react-router-dom";
import { Progress } from 'antd';
import ModalEditProfile from "../ModalEditProfile";
import ModalEditAboutMe from "../ModalEditAboutMe";
import ModalEditSkills from "../ModalEditSkills";
import ModalEditLink from "../ModalEditLink";
import ModalEditEducation from "../ModalEditEducation";
import ModalEditCompany from "../ModalEditCompany";
import ModalContactInfo from "../ModalContactInfo";
import FileUploadModal from "../FileUploadModal";
import ArticleCard from "../ArticleCard";
import EditPostModalComponent from "../EditPostModal";


export default function ProfileCard({ currentUser, onEdit }) {

  const [allStatuses, setAllStatuses] = useState([]);
  const [currentProfile, setCurrentProfile] = useState({});
  const [userPosts, setUserPosts] = useState([]);
  const [userArticles, setUserArticles] = useState([]);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [statusesLoaded, setStatusesLoaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressProfile, setProgressProfile] = useState(0);


  const [currentImage, setCurrentImage] = useState(null);
  
  const [postImage, setPostImage] = useState([]);
  const [status, setStatus] = useState("");
  const [type, setType] = useState("post");
  const [currentPost, setCurrentPost] = useState(null);

   
  const [modalOpen, setModalOpen] = useState(false);
  const [modal2Open, setModal2Open] = useState(false);
  const [modalOpenAboutMe, setModalOpenAboutMe] = useState(false);
  const [modalOpenSkills, setModalOpenSkills] = useState(false);
  const [modalOpenLink, setModalOpenLink] = useState(false);
  const [modalOpenEducation, setModalOpenEducation] = useState(false);
  const [modalOpenCompany, setModalOpenCompany] = useState(false);
  const [modalOpenContact, setModalOpenContact] = useState(false);
  
  const [expandedAbout, setExpandedAbout] = useState(false);
  const [expandedSkills, setExpandedSkills] = useState(false);
  
  const location = useLocation();


  const [profileViews, setProfileViews] = useState(0);
  const conicColors = { '0%': '#c5ccc2ff', '50%': '#93bbc1ff', '100%': '#d3dbd9ff', };
  const profileToShow = currentProfile.email ? currentProfile : currentUser;
  const isMyProfile = currentUser?.userID && (currentUser.userID === profileToShow?.userID || currentUser.userID === profileToShow?.id);
  const [topProfile, setTopProfile] = useState(null);
  const [modalEditPostOpen, setModalEditPostOpen] = useState(false);
  
  
  
  const navigate = useNavigate();
  const goToRoute = (route) => {
    navigate(route);
  };

  const uploadPostImage = async (file) => {
  try {
    const imageUrl = await uploadImageAPI(file);
    return imageUrl;
  } catch (error) {
    console.error("Error uploading post image:", error);
    toast.error("Error uploading image.");
    return null;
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

  const updateStatus = async (
    postImageEdit, type, newContent, newTitle, newBanner) => {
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
  postImage: Array.isArray(postImageEdit)
    ? postImageEdit
    : postImageEdit
    ? [postImageEdit]
    : [],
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

  const getImage = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (currentImage?.preview) {
      URL.revokeObjectURL(currentImage.preview);
    }
    const preview = URL.createObjectURL(file);
    setCurrentImage({ file, preview });
  };

  const handleUploadImage = async () => {
    if (!currentUser?.userID || !currentImage?.file) return;

    try {
      const uploadedUrl = await uploadImageAPI(currentImage.file);

      if (uploadedUrl) {
  await editProfile(currentUser.userID, { imageLink: uploadedUrl });
  
  setCurrentProfile(prev => ({ ...prev, imageLink: uploadedUrl }));
  
  toast.success("Profile has been updated successfully!");
  setModal2Open(false);
  URL.revokeObjectURL(currentImage.preview);
  setCurrentImage(null);
}
    } catch (err) {
      console.error("Error uploading image or updating profile:", err);
    }
  };

  useEffect(() => {
    let unsubscribeUser;

    if (location?.state?.email) {
      unsubscribeUser = getSingleUser((profile) => {
        setCurrentProfile(profile);
        setProfileLoaded(true);
      }, location.state.email);
    } else if (currentUser?.email) {
      unsubscribeUser = getSingleUser((profile) => {
        setCurrentProfile(profile);
        setProfileLoaded(true);
      }, currentUser.email);
    }

    return () => unsubscribeUser && unsubscribeUser();
  }, [location?.state?.email, currentUser?.email]);

  useEffect(() => {
    if (!currentProfile) return;

    const profileFields = [
      "name",
      "headline",
      "city",
      "country",
      "aboutMe",
      "skills",
      "college",
      "company",
      "industry",
      "website",
      "imageLink",
    ];

    const filledFields = profileFields.filter(
      (field) => currentProfile[field] && currentProfile[field].trim() !== ""
    );

    const progressValue = Math.round((filledFields.length / profileFields.length) * 100);
    setProgressProfile(progressValue);
  }, [currentProfile]);
  
  useEffect(() => {
    const fetchTopProfile = async () => {
      if (!currentUser?.userID) return;

      const topId = await calculateTopInteraction(currentUser.userID);
      if (topId) {
        const profile = await getUserById(topId);
        setTopProfile(profile);
      }
    };

    fetchTopProfile();
  }, [currentUser]);

  useEffect(() => {
    if (!profileToShow?.email) return;

    const unsubscribe = getStatus((allStatuses) => {
      setAllStatuses(allStatuses);

      const emailToMatch = profileToShow.email.trim().toLowerCase();
      const idToMatch = profileToShow.userID?.trim();
      const filtered = allStatuses.filter(
        (s) =>
          (s.userEmail?.trim()?.toLowerCase() === emailToMatch) ||
          (s.userID?.trim() === idToMatch)
      );

      const userPostsFiltered = filtered.filter((s) => s.type === "post" || !s.type);
      const userArticlesFiltered = filtered.filter((s) => s.type === "article");

      setUserPosts(userPostsFiltered);
      setUserArticles(userArticlesFiltered);
      setStatusesLoaded(true);

      if (filtered.length > 0) {
      } else {
      }
    });

    return () => unsubscribe && unsubscribe();
  }, [profileToShow]);

  useEffect(() => {
  if (!profileToShow?.userID || !currentUser?.userID) return;

  if (currentUser.userID === profileToShow.userID) {
    getProfileViews(profileToShow.userID, (viewsCount) => {
      setProfileViews(viewsCount || 0);
    });
  } else {

    addProfileView(profileToShow.userID, currentUser.userID);
  }
}, [profileToShow?.userID, currentUser?.userID]);

  return (
    <>

      <div className="profile-container">

        <div className="profile-card-space">

          <div className="first-profile-card">
            <div>
              {currentUser?.userID === profileToShow?.userID && (
                <div className="edit-btn">
                  <button
                    className="style-edit-btn"
                    onClick={() => setModalOpen(true)}
                  >
                    <BiPencil size={20} />
                  </button>
                </div>
              )}
            </div>
            <div className="image-row">
              <img
                className="profile-image"
                onClick={() => setModal2Open(true)}
                src={profileToShow?.imageLink || DefaultAvatar}
                alt="profile-img" />
            </div>

            <div className="info-profile-row">

              <div className="main-info-profile">



                <div className="profile-user-name">

                  {profileToShow?.name?.length
                    ? profileToShow.name
                    : currentUser?.name}</div>
                <div className="profile-user-heading">
                  {profileToShow?.headline?.trim()
                    ? profileToShow.headline
                    : <></>}
                </div>
                <div className="location-and-contact">
                  <div className="profile-user-location">
                    {profileToShow?.city || currentUser?.city}
                    {(profileToShow?.city || currentUser?.city) &&
                      (profileToShow?.country || currentUser?.country) && ", "}
                    {profileToShow?.country || currentUser?.country}
                  </div>

                  {(profileToShow?.city || profileToShow?.country || currentUser?.city || currentUser?.country) && (
                    <div className="contact-dot"></div>
                  )}

                  <div
                    className="profile-user-contact"
                    onClick={() => setModalOpenContact(true)}
                  >
                    Contact info
                  </div>
                </div>


              </div>

            </div>



          </div>

          <div className="second-profile-card">

            <div className="div-card">
              {currentUser?.userID === profileToShow?.userID && (
                <div className="edit-btn">
                  <button
                    className="style-edit-btn"
                    onClick={() => setModalOpenLink(true)}
                  >
                    <BiPencil size={20} />
                  </button>
                </div>
              )}

              <div className="title-div">Main Link</div>
              <div className="link-space">
                {profileToShow?.website?.trim() ? (
                  <a href={profileToShow.website} target="_blank" rel="noopener noreferrer">
                    <span>{profileToShow.website}</span>
                    <LuLink size={14} />
                  </a>
                ) : (
                  <div className="no-link-yet">A main link you want to add</div>
                )}
              </div>

            </div>

            <div className="div-card">
              {isMyProfile && (
                <div className="edit-btn">
                  <button
                    className="style-edit-btn"
                    onClick={() => setModalOpenAboutMe(true)}
                  >
                    <BiPencil size={20} />
                  </button>
                </div>
              )}
              <div className="title-div">About me</div>

              <div className="">
                <div className={
                  `profile-user-location
              ${expandedAbout ? "expanded" : ""}`}>
                  {profileToShow?.aboutMe?.trim()
                    ? profileToShow.aboutMe
                    : "Tell something about yourself"} </div>

                {(profileToShow?.aboutMe?.trim()?.length ?? currentUser?.aboutMe?.trim()?.length ?? 0) > 100 && (
                  <button
                    className="toggle-about-btn"
                    onClick={() => setExpandedAbout(!expandedAbout)}
                  >
                    {expandedAbout ? "See less" : "See more"}
                  </button>
                )}

              </div>

            </div>

            <div className="div-card">

              <div className="title-div">Skills</div>
              <div>
                {isMyProfile && (
                  <div className="edit-btn">
                    <button
                      className="style-edit-btn"
                      onClick={() => setModalOpenSkills(true)}
                    >
                      <BiPencil size={20} />
                    </button>
                  </div>

                )}
              </div>


              <div className="">
                <div
                  className={
                    `profile-user-location
                  ${expandedSkills ? "expanded" : ""}`}
                >
                  {profileToShow?.skills?.trim() ? profileToShow.skills
                    : "Write down your most outstanding skills"}
                </div>

                {(profileToShow?.skills?.trim()?.length ?? currentUser?.skills?.trim()?.length ?? 0) > 100 && (
                  <button
                    className="toggle-skills-btn"
                    onClick={() => setExpandedSkills(!expandedSkills)}
                  >
                    {expandedSkills ? "See less" : "See more"}
                  </button>)}
              </div>

            </div>

            <div className="div-card">
              <div className="title-and-edit-space">
                <div className="title-education">
                  Education</div>
                <div>
                  {currentUser?.userID === profileToShow?.userID && (
                    <div className="edit-btn">
                      <button
                        className="style-edit-btn"
                        onClick={() => setModalOpenEducation(true)}
                      >
                        <BiPencil size={20} />
                      </button>
                    </div>
                  )}
                </div>

              </div>
              <div className="small-info-space">
                <p className="profile-user-location">
                  {profileToShow?.college?.trim()
                    ? profileToShow.college
                    : "Fill in your education"}</p>
              </div>

            </div>

            <div className="div-card">
              <div className="title-div">
                Company and Industry</div>
              <div>
                {currentUser?.userID === profileToShow?.userID && (
                  <div className="edit-btn">
                    <button
                      className="style-edit-btn"
                      onClick={() => setModalOpenCompany(true)}
                    >
                      <BiPencil size={20} />
                    </button>
                  </div>
                )}
              </div>


              <div className="company-and-industry-space">
                <div className="profile-user-location">
                  {profileToShow?.company?.trim()
                    ? profileToShow.company
                    : "Current company"}
                </div>

                {(profileToShow?.company?.length || currentUser?.company) &&
                  (profileToShow?.industry?.length || currentUser?.industry) && (
                    <div className="contact-dot"></div>
                  )}

                <div className="profile-user-location">
                  {profileToShow?.industry?.trim()
                    ? profileToShow.industry
                    : "Related industry"}
                </div>
              </div>

            </div>

            <div className="div-card">
              <div className="title-div">Your articles and publications</div>
              <span className="profile-user-location">All the posts and articles you share will appear here</span>
            </div>

            {!profileLoaded || !statusesLoaded ? (
              <div className="div-loading">
                Loading your publications...</div>
            ) : userPosts.length === 0 && userArticles.length === 0 ? (
              <div className="cad-no-post-yet">
                <img src={NoPostToSeeImg} alt="No data" className="no-data-to-see-img" />
                <p className="no-data-to-see-in-the-page">
                  There are no posts or articles created
                </p>
              </div>
            ) : (
              <>
                {userArticles.map((article) => (
                  <ArticleCard
                    key={article.id} 
                    article={article}
                    getEditData={handleEditArticle}
                    fromProfile={true}
                  />
                ))}
                {userPosts.map((post) => (
                  <PostsCard
                    key={post.id}
                    post={post}
                    getEditData={getEditData}
                    fromProfile={true}
                  />
                ))}
              </>
            )}

          </div>

        </div>

        <div className="right-card">
          {currentUser?.userID === profileToShow?.userID && (
            <div className="right-card-profile-progress-container">

              <div className="profile-left-card-user-name">Profile progress</div>
              <div className="profile-left-card-user-headline">{progressProfile < 100
                ? `Your profile is complete at ${progressProfile}%`
                : <div className="">
                  ¡Profile completed!</div>}</div>
              <Progress
                className="progres-profile-graph"
                type="circle"
                percent={progressProfile}
                size={100}
                strokeColor={conicColors}
                strokeWidth={8} />


            </div>
          )}
          {currentUser?.userID !== profileToShow?.userID && topProfile ? (
            <div className="most-visited-profiles-container">
              <div className="profile-left-card-user-name">Most visited profile</div>
              <img
                className="icon-most-visited-profile" 
                src={topProfile.imageLink || DefaultAvatar}
                alt={topProfile.name}
                onClick={() =>
                  navigate("/profile", {
                    state: { email: topProfile.email },
                  })
                }
              />

              <span className="most-visited-profile-name-style">{topProfile.name}</span>
              <span className="profile-left-card-user-headline">{topProfile.headline}</span>
              {profileToShow?.email !== topProfile.email && (
                <button
                  className="button-see-most-visited-profile"
                  onClick={() =>
                    navigate("/profile", {
                      state: { email: topProfile.email },
                    })
                  }
                >
                  See profile
                </button>
              )}
            </div>
          ) : (
            currentUser?.userID !== profileToShow?.userID && (
              <span className="no-frequent-profile-text">
                There are no frequent profiles yet
              </span>
            )
          )}



          <div className="right-card-tips-container">
          <img
          className="tips-symbol"
          src={StarTipsSymbol}
          alt="tips symbol"
          />
            <div className="profile-left-card-user-name">Tips for your profile</div>

            <div className="profile-left-card-user-headline">
              Add your achievements, projects, or certifications. Make your professional story shine!</div>


          </div>

          <div className="right-card-tips-container">

            
            {currentUser?.userID === profileToShow?.userID && (
              <div>
                <div className="profile-left-card-user-name">Profile Views</div>
                <div 
              className="profile-left-card-user-headline">
                Has been visited {profileViews} times</div>
              </div>)}

              {!isMyProfile && (
  <div className="right-card-tips-container">
    <div className="profile-left-card-user-name">Activity summary</div>
    <div className="profile-left-card-user-headline">
      {userPosts.length} posts · {userArticles.length} articles published
    </div>
  </div>
)}

          </div>



        </div>


        <ModalEditProfile
          modalOpen={modalOpen}
          setModalOpen={setModalOpen}
          currentUser={profileToShow}
          onEdit={() => {

            if (location?.state?.email) {
              getSingleUser(setCurrentProfile, location.state.email);
            } else {
              getSingleUser(setCurrentProfile, currentUser?.email);
            }
          }}
        />
        <ModalEditSkills
          modalOpen={modalOpenSkills}
          setModalOpen={setModalOpenSkills}
          currentUser={profileToShow}
          onEdit={() => {

            if (location?.state?.email) {
              getSingleUser(setCurrentProfile, location.state.email);
            } else {
              getSingleUser(setCurrentProfile, currentUser?.email);
            }
          }}
        />
        <ModalEditAboutMe
          modalOpen={modalOpenAboutMe}
          setModalOpen={setModalOpenAboutMe}
          currentUser={profileToShow}
          onEdit={() => {
            if (location?.state?.email) {
              getSingleUser(setCurrentProfile, location.state.email);
            } else {
              getSingleUser(setCurrentProfile, currentUser?.email);
            }
          }}
        />
        <ModalEditLink
          modalOpen={modalOpenLink}
          setModalOpen={setModalOpenLink}
          currentUser={profileToShow}
          onEdit={() => {
            if (location?.state?.email) {
              getSingleUser(setCurrentProfile, location.state.email);
            } else {
              getSingleUser(setCurrentProfile, currentUser?.email);
            }
          }}
        />
        <ModalEditEducation
          modalOpen={modalOpenEducation}
          setModalOpen={setModalOpenEducation}
          currentUser={profileToShow}
          onEdit={() => {
            if (location?.state?.email) {
              getSingleUser(setCurrentProfile, location.state.email);
            } else {
              getSingleUser(setCurrentProfile, currentUser?.email);
            }
          }}
        />

        <ModalEditCompany
          modalOpen={modalOpenCompany}
          setModalOpen={setModalOpenCompany}
          currentUser={profileToShow}
          onEdit={() => {
            if (location?.state?.email) {
              getSingleUser(setCurrentProfile, location.state.email);
            } else {
              getSingleUser(setCurrentProfile, currentUser?.email);
            }
          }}
        />
        <ModalContactInfo
          modalOpen={modalOpenContact}
          setModalOpen={setModalOpenContact}
          currentUser={profileToShow}
          onEdit={() => {
            if (location?.state?.email) {
              getSingleUser(setCurrentProfile, location.state.email);
            } else {
              getSingleUser(setCurrentProfile, currentUser?.email);
            }
          }}
        />

        <FileUploadModal
        currentUser={currentUser}
          currentImage={currentImage}
          getImage={getImage}
          handleUploadImage={handleUploadImage}
          setModal2Open={setModal2Open}
          modal2Open={modal2Open}
          progress={progress}
          setCurrentImage={setCurrentImage} />

        <EditPostModalComponent
          modalEditPostOpen={modalEditPostOpen}
          setModalEditPostOpen={setModalEditPostOpen}
          post={currentPost}
          setPostImage={setPostImage}
          status={status}
          setStatus={setStatus}
          updateStatus={updateStatus}
          type={type}
          uploadPostImage={uploadPostImage}
        />
      </div></>
  );
}
