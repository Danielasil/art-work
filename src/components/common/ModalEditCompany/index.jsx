import React, { useState, useEffect } from "react";
import { Modal } from "antd";
import { editProfile } from "../../../api/FirestoreAPI";

const ModalEditCompany = ({ modalOpen, setModalOpen, currentUser, onEdit }) => {
  const [editInputs, setEditInputs] = useState({
    company: "",
    industry: "",
  });

  useEffect(() => {
    if (currentUser) {
      setEditInputs({
        company: currentUser.company || "",
        industry: currentUser.industry || "",
      });
    }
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
      title={<span className="title-div">Edit Company and Industry</span>}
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
        <label className="profile-user-location">Company</label>
        <input 
        onChange={getInput}
        className="edit-input" 
        placeholder="Company"
        name="company"
        value={editInputs.company}/>

        <label className="profile-user-location">Industry</label>
        <input 
        onChange={getInput}
        className="edit-input" 
        placeholder="Industry"
        name="industry"
        value={editInputs.industry}
        />
        </div>
     
    </Modal>
  );
};

export default ModalEditCompany;