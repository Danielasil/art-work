import React, { useState, useEffect } from "react";
import { Modal } from "antd";
import { editProfile } from "../../../api/FirestoreAPI"; 

const ModalEditEducation = ({ 
  modalOpen, 
  setModalOpen,
  currentUser,
  onEdit, 
}) => {
  
  const [editInputs, setEditInputs] = useState({
    college: currentUser?.college || "",
  });

  useEffect(() => {
    setEditInputs({
      college: currentUser?.college || "",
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
      title={<span className="title-div">Edit Education</span>}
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
        <label className="profile-user-location">College</label>
        <input 
        onChange={getInput}
        className="edit-input" 
        placeholder="Your College"
        name="college"
        value={editInputs.college}
        />
        </div>
     
    </Modal>
  );
};

export default ModalEditEducation;