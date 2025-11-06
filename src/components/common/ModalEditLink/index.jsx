import React, { useState, useEffect } from "react";
import { Modal } from "antd";
import { editProfile } from "../../../api/FirestoreAPI"; 

const ModalEditLink = ({ 
  modalOpen, 
  setModalOpen,
  currentUser,
  onEdit, 
}) => {
  const [editInputs, setEditInputs] = useState({
    website: currentUser?.website || "",
  });

  useEffect(() => {
    setEditInputs({
      website: currentUser?.website || "",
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
      title={<span className="title-div">Edit Link to Your Website</span>}
      centered
      open={modalOpen}
      onCancel={() =>  setModalOpen(false)}
      footer={[
       <div className="row-save-btn">
        <button 
        className="save-btn"
        onClick={updateProfileData}>Save Changes</button>
        </div>,
      ]}
    >
        <div className="profile-edit-inputs">
        <label className="profile-user-location">Website Link</label>
        <input 
        onChange={getInput}
        className="edit-input" 
        placeholder="Website"
        name="website"
        value={editInputs.website}
        />
        </div>
     
    </Modal>
  );
};

export default ModalEditLink;