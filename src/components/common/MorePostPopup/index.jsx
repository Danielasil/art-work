import React from "react";
import "./index.scss";
import { RiDeleteBin6Line } from "react-icons/ri";
import { MdOutlineEdit } from "react-icons/md";

import { AiOutlineDelete } from "react-icons/ai";
import { LiaPenSolid } from "react-icons/lia";

export default function MorePostPopup({
  item,
  getEditData, 
  deleteItem,
  type = "post", 
  
}) {
  
  const editLabel = type === "article" ? "Edit article" : "Edit post";
  const deleteLabel = type === "article" ? "Delete article" : "Delete post";

  return (
    <div className="popup-more">
      <span
        className="popup-more-option"
        onClick={() => getEditData(item, type)}
      >
        <LiaPenSolid size={20} /> {editLabel}
      </span>

      <span
        className="popup-more-option"
        onClick={() => item?.id && deleteItem(item.id)}

      >
        <AiOutlineDelete size={20} /> {deleteLabel}
      </span>
    </div>
  );
}
