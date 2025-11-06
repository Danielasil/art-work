import React, {useState} from "react";
import { Modal} from "antd";
import "./index.scss";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";


const ModalImagesGalery = ({ 
  isGalleryOpen,
  setIsGalleryOpen, 
  images = [] 
}) => {
   const imageArray = Array.isArray(images) ? images : [images].filter(Boolean);
   const [currentIndex, setCurrentIndex] = useState(0);

 const prevImage = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? imageArray.length - 1 : prev - 1
    );
  };

  const nextImage = () => {
    setCurrentIndex((prev) =>
      prev === imageArray.length - 1 ? 0 : prev + 1
    );
  };
  return (
    <Modal
      centered
      className="transparent-modal" 
      closable={false} 
      open={isGalleryOpen}
      onCancel={() => setIsGalleryOpen(false)}
       footer={null} 
 
    >
      <div className="carousel-container">
        {imageArray.length > 1 && (
          <div className="my-carousel-prev" onClick={prevImage}>
            <LeftOutlined />
          </div>
        )}

        <div className="carousel-slide">
          <img
            className="galery-element-img"
            src={imageArray[currentIndex]}
            alt={`slide ${currentIndex + 1}`}
          />
        </div>

        {imageArray.length > 1 && (
          <div className="my-carousel-next" onClick={nextImage}>
            <RightOutlined />
          </div>
        )}
      </div>
      
    </Modal>
  );
};
export default ModalImagesGalery;