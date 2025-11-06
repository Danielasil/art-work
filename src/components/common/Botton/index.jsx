import React from "react";
import './index.scss';

export default function Button( {title, onClick}){
    return(
        <button 
        className="popup-profile-option"
        onClick={onClick}>{title}</button>
    )
}