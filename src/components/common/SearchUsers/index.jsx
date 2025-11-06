import React from "react";
import "./index.scss";
import { AiOutlineClose } from "react-icons/ai";

export default function SearchUsers({setIsSearch, setSearchInput}) {
    return(
        <div className="search-users">
            <input 
            className="search-input-space"
            placeholder="Search users..."
            onChange={(event) => setSearchInput(event.target.value)}>
                
            </input>
            <AiOutlineClose 
            className="close-search"
                size={15}
                onClick={() => {
                    setIsSearch(false);
                    setSearchInput("")
                }}/>
            </div>
    )
}