import React, { useState, useEffect } from "react";
import { Modal } from "antd";
import { editProfile } from "../../../api/FirestoreAPI"; 

const ModalEditSkills = ({ 
  modalOpen, 
  setModalOpen,
  currentUser,
  onEdit, 
}) => {
  
  const [editInputs, setEditInputs] = useState({
    sliks: currentUser?.sliks || "",
  });

  useEffect(() => {
    setEditInputs({ sliks: currentUser?.sliks || "" });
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
      title={<span className="title-div">Edit skills</span>}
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
        <label className="profile-user-location">Skills</label>
        <textarea
        className="edit-input" 
        rows={5}
        onChange={getInput}
        placeholder="Your Skills"
        name="skills"
        value={editInputs.skills}
        />
        </div>
     
    </Modal>
  );
};

export default ModalEditSkills;