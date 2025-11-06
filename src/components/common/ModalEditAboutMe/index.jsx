import React, { useState, useEffect } from "react";
import { Button, Modal } from "antd";
import { editProfile } from "../../../api/FirestoreAPI"; 

const ModalEditAboutMe = ({ 
  modalOpen, 
  setModalOpen,
  currentUser,
  onEdit, 
}) => {
  const [editInputs, setEditInputs] = useState({
    aboutMe: currentUser?.aboutMe || "",
  });

  useEffect(() => {
    setEditInputs({ aboutMe: currentUser?.aboutMe || "" });
  }, [currentUser]);

  const getInput = (event) => {
    const { name, value } = event.target;
    setEditInputs({ ...editInputs, [name]: value });
  };

  const updateProfileData = async () => {
    await editProfile(currentUser?.userID, editInputs);
    await onEdit?.();
    setModalOpen(false);
  };

  return (
    <Modal
      title={<span className="title-div">Edit about me</span>}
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
      <div className="profile-edit-inputs">
        <label className="profile-user-location">About me</label>
        <textarea
        className="edit-input" 
        rows={5}
        onChange={getInput}
        placeholder="Tell something about you..."
        name="aboutMe"
        value={editInputs.aboutMe}
        />
        </div>
    </Modal>
  );
};

export default ModalEditAboutMe;