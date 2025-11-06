import React, { useState, useRef, useEffect } from "react";
import "./index.scss";
import { Button, Modal } from 'antd';
import { AiOutlineClose } from "react-icons/ai";
import { uploadPostImage } from "../../../api/ImageUpload";
import Cropper from "react-easy-crop";
import getCroppedImg from "../../../helpers/cropImage";
import { getAuth } from "firebase/auth";

export default function BannerUploadModal({
  modalBannerOpen,
  setModalBannerOpen,
  setBannerImage, 
}) {
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const hasFile = !!selectedFile;
  const [previewImage, setPreviewImage] = useState(null);
  const handleAddImageBanner = () => fileInputRef.current?.click();


  const [crop, setCrop] = useState({ x: 0, y: 0 });
const [zoom, setZoom] = useState(1);
const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
const [isCropping, setIsCropping] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) setSelectedFile(file);
  };

  const handleRemoveImage = () => {
  setSelectedFile(null);
  setPreviewImage(null); 
  setBannerImage(null); 
  if (fileInputRef.current) fileInputRef.current.value = null;
  };
  
  const handleUploadImage = async () => {
  if (!selectedFile) return;

  let uploadedUrls = [];
  const auth = getAuth();
const user = auth.currentUser;
const userId = user?.uid || "anonymous";

  if (isCropping && previewImage && croppedAreaPixels) {
  const croppedImage = await getCroppedImg(previewImage, croppedAreaPixels);
  const croppedFile = await fetch(croppedImage)
    .then(res => res.blob())
    .then(blob => new File([blob], selectedFile.name, { type: "image/jpeg" }));

  uploadedUrls = await uploadPostImage([croppedFile], setProgress, userId);
} else {
  uploadedUrls = await uploadPostImage([selectedFile], setProgress, userId);
}

  if (uploadedUrls && uploadedUrls.length > 0) {
    setBannerImage(uploadedUrls[0]); 
  }

  setModalBannerOpen(false);
  setSelectedFile(null);
  setProgress(0);
  setIsCropping(false);
};

  const onCropComplete = (croppedArea, croppedPixels) => {
  setCroppedAreaPixels(croppedPixels);
  };

  useEffect(() => {
  if (!selectedFile) return;
  const objectUrl = URL.createObjectURL(selectedFile);
  setPreviewImage(objectUrl);

}, [selectedFile]);

     return (
    <Modal
      title={<span className="title-div">Add a banner image</span>}
      centered
      open={modalBannerOpen}
      onCancel={() => setModalBannerOpen(false)}
      footer={[
        <Button
          key="add"
          type="default"
          disabled={hasFile}
          className="save-btn"
          onClick={handleAddImageBanner}
        >
          Select image
        </Button>,
        <Button
          key="upload"
          className="save-btn"
          disabled={!selectedFile}
          onClick={handleUploadImage}
        >
          Upload
        </Button>,
      ]}
    >
     <div className="banner-upload-main">
  {previewImage && (
    <div className="preview-container-banner">
      {isCropping ? (
        <div className="crop-element">
          <Cropper
            image={previewImage}
            crop={crop}
            zoom={zoom}
            aspect={16 / 9}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
          />
        </div>
      ) : (
        <img
          src={previewImage}
          alt="preview"
          className="image-preview-banner"
        />
      )}

      <span className="remove-img-button" onClick={handleRemoveImage}>
        <AiOutlineClose />
      </span>

      <div className="crop-container">
        {!isCropping ? (
          <Button onClick={() => 
           setIsCropping(true)} 
           className="crop-btn">
            Crop Image
          </Button>
        ) : (
          <Button onClick={() => 
          setIsCropping(false)} 
          className="crop-btn">
            Cancel Crop
          </Button>
        )}
      </div>

      {progress > 0 && progress < 100 && (
        <p className="upload-progress">Uploading... {progress}%</p>
      )}
    </div>
  )}
</div>

     <input
  ref={fileInputRef}
  type="file"
  accept="image/*"
  style={{
    position: "absolute",
    width: 0,
    height: 0,
    opacity: 0,
    pointerEvents: "none",
  }}
  onChange={handleFileChange}
/>
    </Modal>
  );
}
