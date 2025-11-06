import React, {useState} from "react";
import { editProfile } from "../../../api/FirestoreAPI";
import "./index.scss";
import { MdOutlineClose } from 'react-icons/md';

export default function ProfileEdit({onEdit, currentUser}){
    const [editInputs, setEditInputs] = useState({
       name: currentUser?.name || "",
       headline: currentUser?.headline || "",
       location: currentUser?.location || "",
       company: currentUser?.company || "",
       college: currentUser?.college || "",
       website: currentUser?.website || "",
       city: currentUser?.city || "",
       industry: currentUser?.industry || "",
       skills: currentUser?.skills || "",
       aboutMe: currentUser?.aboutMe || "",
       country: currentUser?.country || "",
       
       

    });
    const getInput=(event) =>{
    let {name, value} = event.target;
    let input = {[name]: value};
    setEditInputs({...editInputs, ...input});
    };
    
    const updateProfileData = async () => {
      await editProfile(currentUser?.userID, editInputs);
      await onEdit();
    };
    return (
        <div className="profile-container">
        
        <div className="profile-card-edit-space">
        <div className="title-and-close-space">
        <p className="title-edit">Edit presentation</p>
        
        <MdOutlineClose
        size={20}
        className="style-goback-edit-btn"
        onClick={onEdit} />
        </div>
        
  
        <div className="profile-edit-inputs">
        <label>Name</label>
        <input 
        onChange={getInput}
        className="edit-input" 
        placeholder="Name"
        name='name'
        value={editInputs.name}/>

        <label>Headline</label>
        <input 
        onChange={getInput}
        className="edit-input" 
        placeholder="Headline"
        name="headline"
        value={editInputs.headline}/>
        
        <label>Country</label>
        <input 
        onChange={getInput}
        className="edit-input" 
        placeholder="Country"
        name="country"
        value={editInputs.country}/>

        <label>City</label>
        <input 
        onChange={getInput}
        className="edit-input" 
        placeholder="City"
        name="city"
        value={editInputs.city}/>

        
        <label>Company</label>
        <input 
        onChange={getInput}
        className="edit-input" 
        placeholder="Company"
        name="company"
        value={editInputs.company}/>
        
        <label>Industry</label>
        <input 
        onChange={getInput}
        className="edit-input" 
        placeholder="Industry"
        name="industry"
        value={editInputs.industry}
        />

        <label>College</label>
        <input 
        onChange={getInput}
        className="edit-input" 
        placeholder="College"
        name="college"
        value={editInputs.college}
        />

        <label>Website</label>
        <input 
        onChange={getInput}
        className="edit-input" 
        placeholder="Website"
        name="website"
        value={editInputs.website}
        />
        
        <label>About</label>
        <textarea
        className="common-textArea" 
        rows={5}
        onChange={getInput}
        placeholder="Tell something about you..."
        name="aboutMe"
        value={editInputs.aboutMe}
        />

        <label>Skills</label>
        <textarea
        className="edit-input" 
        rows={5}
        onChange={getInput}
        placeholder="Skills"
        name="skills"
        value={editInputs.skills}
        />
        </div>

        <div className="row-save-btn">
        <button 
        className="save-btn"
        onClick={updateProfileData}>Save</button>
        </div>

        </div>
        <div className="right-card">Hola editado</div>
        </div>
        
      
    );
}