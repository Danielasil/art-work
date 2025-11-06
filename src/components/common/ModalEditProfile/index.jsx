
import React, { useState, useEffect } from "react";
import { Modal } from "antd";
import { editProfile } from "../../../api/FirestoreAPI"; 

const ModalEditProfile = ({ 
  modalOpen, 
  setModalOpen,
  currentUser,
  onEdit, 
}) => {
  const [editInputs, setEditInputs] = useState({
    name: currentUser?.name || "",
    headline: currentUser?.headline || "",
    city: currentUser?.city || "",
    country: currentUser?.country || "",
  });

  useEffect(() => {
    setEditInputs({
      name: currentUser?.name || "",
      headline: currentUser?.headline || "",
      city: currentUser?.city || "",
      country: currentUser?.country || "",
    });
  }, [currentUser]);

  const getInput = (event) => {
    const { name, value } = event.target;
    setEditInputs({ ...editInputs, [name]: value });
  };

  const updateProfileData = async () => {
    if (!currentUser?.userID) return;
    await editProfile(currentUser.userID, editInputs);
    await onEdit?.();
    setModalOpen(false);
  };

  return (
    <Modal
      title={<span className="title-div">Edit Profile</span>}
      centered
      open={modalOpen}

      onCancel={() => setModalOpen(false)}
      footer={[
       <div className="row-save-btn">
        <button 
        className="save-btn"
        onClick={updateProfileData}>Save Changes</button>
        </div>,
      ]}
    >
        <div className="">
        <label 
        className="profile-user-location">Name</label>
        <input 
        onChange={getInput}
        className="edit-input" 
        placeholder="Name"
        name='name'
        value={editInputs.name}/>

        <label className="profile-user-location">Headline</label>
        <input 
        onChange={getInput}
        className="edit-input" 
        placeholder="Headline"
        name="headline"
        value={editInputs.headline}/>
        
        <label className="profile-user-location">Country</label>
        <input 
        onChange={getInput}
        className="edit-input" 
        placeholder="Country"
        name="country"
        value={editInputs.country}/>

        <label className="profile-user-location">City</label>
        <input 
        onChange={getInput}
        className="edit-input" 
        placeholder="City"
        name="city"
        value={editInputs.city}/>

        
        </div>
    </Modal>
  );
};

export default ModalEditProfile;

