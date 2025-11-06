import React from "react";
import { Modal } from "antd";
import "./index.scss"; 
import { LuMail } from 'react-icons/lu';
import { CgWebsite } from 'react-icons/cg';

const ModalContactInfo = ({ 
  modalOpen, 
  setModalOpen,
  currentUser,
}) => {
 return (
    <Modal
      title={<span className="title-div">{currentUser?.name || "No name"}</span>
      }
      centered
      open={modalOpen}
      onCancel={() => setModalOpen(false)}
      footer={null}
    >
      <div className="div-line"></div>
      <div className="contact-edit-inputs">

        <div className="contact-data-container">
     
          <p className="contact-info-input">
            <span>Email</span>
            {currentUser?.email || "No email added yet"}
          </p>
        </div> 

        <div className="contact-data-container">
       
          <p className="contact-info-input">
            <span>Website</span>
            {currentUser?.website ? (
              <a 
              className="web-site-text"
              href={currentUser.website} 
              target="_blank" 
              rel="noopener noreferrer">
                {currentUser.website}
              </a>
            ) : (
              "No website added yet"
            )}
          </p>
        </div>

      </div>
    </Modal>
  );
};

export default ModalContactInfo;