import React, { useState } from "react";
import { RegisterAPI, GoogleSignAPI, } from "../api/AuthApi";
import {postUserData} from "../api/FirestoreAPI";
import "../sass/LoginComponent.scss";
import ArtWorkLogoFrame from "../assets/ArtWorkLogoFrame.svg";
import GoogleLogo from "../assets/GoogleLogo.png";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

export default function RegisterComponent() {
    let navigate = useNavigate();
    const [credentials, setCredentials] = useState({});
    const register = async () => {
        try{
        let res = await RegisterAPI(credentials.email, credentials.password)
        toast.success("Account created!");
        postUserData({
            name: credentials.name, 
            email: credentials.email});
        navigate("/home");
        localStorage.setItem("userEmail",res.user.email);
        }
        catch(err){
        console.log(err);
        toast.error("Error creating account");
        }
      };

      const googleSignIn = async () => {
      let response = GoogleSignAPI();
      navigate("/home");
      };
      
      
    return (
        <div className="login-container">
            
        <div className="login-wrapper">
            <img 
            className="artwork-logo"
            src={ArtWorkLogoFrame}
            alt="Art Work Logo"></img>

             <h1 className="heading-join-now">
                Art and connection
              </h1>
             <p className="sub-heading">All in one place</p>
             <div className="auth-inputs">

            <input
            onChange={(event) => 
                setCredentials({...credentials, name: event.target.value})
            } 
            type="text"
            className="login-input"
            placeholder="Your name">
            </input>
            
            <input
            onChange={(event) => 
                setCredentials({...credentials, email: event.target.value})
            } 
            type="email"
            className="login-input"
            placeholder="Email or Phone">
            </input>
            
            <input
            onChange={(event) => 
            setCredentials({...credentials, password: event.target.value})
            } 
            type="password"
            className="login-input"
            placeholder="Password (6 or more characters)">
            </input>

            <div className="login-btn-space">
            <button 
            onClick={register}
            className="login-btn">
            <h1 className="btn-text-login">
              Agree & Join
              </h1>
            </button>
            </div>

            <div 
            className="separator-lines" 
            role="separator" 
            aria-label="or">
            <span>or</span>
            </div>

            <div 
            className="google-btn-container"
            onClick={googleSignIn}>
        
            <img
            className="google-logo"
            src={GoogleLogo}></img>
            <p className="google-btn-text">
            Continue with Google</p>
            </div>
           
            <p 
            className="go-to-signup">
            Already on ArtWork?
            <a 
            className="join-now"
            onClick={() => navigate("/")}
            >Sign in</a></p>
            </div>
            </div>

        </div>
            
    );
} 
