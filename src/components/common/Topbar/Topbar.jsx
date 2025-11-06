import React, { useState, useEffect, useRef } from "react";
import './index.scss';
import ArtWorkLogoFrame from '../../../assets/ArtWorkLogoFrame.svg';
import { AiFillHome } from "react-icons/ai";
import { HiUsers } from "react-icons/hi";
import { BsBriefcaseFill } from "react-icons/bs";
import { IoSearchOutline } from "react-icons/io5";
import { AiFillMessage } from "react-icons/ai";
import { IoNotifications } from "react-icons/io5";
import { Avatar } from 'antd';
import { useNavigate } from "react-router-dom";
import { IoApps } from "react-icons/io5";
import { onLogout } from "../../../api/AuthApi";
import ProfilePopup from "../ProfilePopup";
import DefaultAvatar from "../../../assets/DefaultAvatar.png";
import SearchUsers from "../SearchUsers/index";
import SearchResultsCard from "../SearchResultsCard";
import { getCurrentUser, getAllUsers } from "../../../api/FirestoreAPI"



export default function Topbar() {
  const avatarRef = useRef(null);
  const navigate = useNavigate();
  const [showPopup, setShowPopup] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const popupRef = useRef(null);
  const [isSearch, setIsSearch] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [users, setUsers] = useState([]);
  const searchRef = useRef(null);
  const [filteredUsers, setFilteredUsers] = useState([])

  const handleSearch = () => {
    if (searchInput !== '') {
      let searched = users.filter((user) => {
        return Object.values(user)
          .join('')
          .toLowerCase()
          .includes(searchInput.toLocaleLowerCase())
      });

      setFilteredUsers(searched);
    }
    else {
      setFilteredUsers(users);
    }
  };

  const openUser = (user) => {
    navigate('/profile', {
      state: {
        email: user.email,
      },
    });
  };

  const handleHomeClick = () => {
  if (window.location.pathname === "/home") {
    
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {

    goToRoute("/home");
  }
};

  useEffect(() => {
    let debounced = setTimeout(() => {
      handleSearch()
    }, 100)
    return () => clearTimeout(debounced)
  }, [searchInput])

  useEffect(() => {
    const unsubscribe = getCurrentUser(setCurrentUser);
    return () => unsubscribe && unsubscribe();
  }, []);

  const goToRoute = (route) => {
    navigate(route);
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        setShowPopup(false);
      }
    }
    if (showPopup) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showPopup]);

  useEffect(() => {
    getAllUsers(setUsers)
  }, []);

  useEffect(() => {
  function handleClickOutside(event) {
    const modal = document.querySelector(".search-results");

    const clickedOutsideSearch =
      searchRef.current && !searchRef.current.contains(event.target);
    const clickedOutsideModal =
      modal && !modal.contains(event.target);

    if (clickedOutsideSearch && clickedOutsideModal) {
      setIsSearch(false);
      setSearchInput("");
    }
  }

  if (isSearch) {
    document.addEventListener("mousedown", handleClickOutside);
  }

  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, [isSearch]);


  return (
    <div className="topbar-main">

      <img
        className="artw-logo"
        src={ArtWorkLogoFrame}
        alt="art work logo"
        onClick={() => goToRoute("/home")} />

      <div
        ref={searchRef}
        className={`search-container ${!isSearch && searchInput.length === 0 ? "compact" : ""
          }`}>
        {isSearch ? (
          <SearchUsers
            setIsSearch={setIsSearch}
            setSearchInput={setSearchInput}
          />
        ) : (
          <div className="search-space" onClick={() => setIsSearch(true)}>
            <IoSearchOutline 
            className="search-react-icon" size={30} />
            <p>Search</p>
          </div>
        )}

        {searchInput.length === 0 ? (
          <></>
        ) : (
          <SearchResultsCard
          anchorRef={searchRef}
          filteredUsers={filteredUsers}
          openUser={openUser}
          searchInput={searchInput}
          />
        )}
      </div>

      <AiFillHome className={`react-icon ${!isSearch && searchInput.length === 0 ? "compact" : ""
        }`} size={35} onClick={handleHomeClick}/>

      <HiUsers className={`react-icon ${!isSearch && searchInput.length === 0 ? "compact" : ""
        }`}
        size={35} onClick={() => goToRoute("/connections")} />




      <div className={`avatar-wrapper ${!isSearch && searchInput.length === 0 ? "compact" : ""
        }`} >
        <img className="icon-avatar-topbar"
          ref={avatarRef}
          src={currentUser?.imageLink || DefaultAvatar}
          onClick={() => setShowPopup(!showPopup)}
          alt="user avatar" />

        {showPopup && (
          <ProfilePopup
            anchorRef={avatarRef}
            onClose={() => setShowPopup(false)}
          />
        )}
      </div>



    </div>
  );
}