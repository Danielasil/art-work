import React, {useState, useRef, useEffect}from "react";
import { toast } from "react-toastify";
import "./index.scss";
import { Button, Modal} from 'antd';
import { AiOutlineClose } from "react-icons/ai";
import { getAuth } from "firebase/auth";
import {editProfile } from "../../../api/FirestoreAPI";
import { uploadImage as uploadImageAPI } from "../../../api/ImageUpload";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { storage } from "../../../firebaseConfig"; 

export default function FileUploadModal({
  getImage,
  modal2Open,
  setModal2Open,
  currentUser,
  currentImage,
  setCurrentImage,
  onEdit, 
}) {const fileInputRef = useRef(null);
  const auth = getAuth();
  const user = auth.currentUser; 
  const [hasFile, setHasFile] = useState(!!currentImage?.file);

  const handleAddImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveImage = () => {
    setCurrentImage(null);
    setHasFile(false);
  };

  const handleChangeWrapper = (e) => {
    const file = e.target.files[0];
    if (file) setHasFile(true);
    else setHasFile(false);
    getImage(e);
  };
  const handleUploadImage = async () => {
  if (!currentUser?.userID || !currentImage?.file) return;

  try {
    const uploadedUrl = await uploadImageAPI(currentImage.file, currentUser);

    if (uploadedUrl) {
      await editProfile(currentUser.userID, { imageLink: uploadedUrl });

      setCurrentImage(null);
      setModal2Open(false);
      toast.success("Profile updated!");
    }
  } catch (err) {
    console.error("Error uploading image or updating profile:", err);
    toast.error("Failed to upload profile image.");
  }
};
  useEffect(() => {
    if (modal2Open) {
      setHasFile(!!currentImage?.file);
    }
  }, [modal2Open, currentImage]);

  return (
    <Modal
      title={<span className="title-div">Add a Profile Image</span>}
      centered
      open={modal2Open}
      onCancel={() => setModal2Open(false)}
      footer={[
        <Button
          key="add"
          type="default"
          disabled={hasFile}
          className="save-btn"
          onClick={handleAddImageClick}
        >
          Add an Image
        </Button>,

        <Button
  key="upload"
  className="save-btn"
  disabled={!hasFile || !getAuth().currentUser}
  onClick={handleUploadImage}
>
  Upload
</Button>,
      ]}
    >
      <div className="image-upload-main">
        {currentImage?.preview && (
          <div style={{ position: "relative" }}>
            <img src={currentImage.preview} alt="preview" />
            <span className="remove-img-button" onClick={handleRemoveImage}>
              <AiOutlineClose />
            </span>
          </div>
        )}

        <input
          ref={fileInputRef}
          hidden
          id="image-upload"
          type="file"
          accept="image/*"
          onChange={handleChangeWrapper}
        />
      </div>
    </Modal>
  );
}