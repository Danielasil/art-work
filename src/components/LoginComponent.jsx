import React, { useState } from "react";
import { LoginAPI, GoogleSignAPI, } from "../api/AuthApi";
import "../sass/LoginComponent.scss";
import ArtWorkLogoFrame from "../assets/ArtWorkLogoFrame.svg";
import GoogleLogo from "../assets/GoogleLogo.png";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

export default function LoginComponent() {
    let navigate = useNavigate();
    const [credentials, setCredentials] = useState({});
    const login = async () => {
        
        try {
    const user = await LoginAPI(credentials.email, credentials.password);
    toast.success("Signed successfully!");
    localStorage.setItem("userEmail", user.email);
    navigate("/home");
  } catch (err) {
    console.log(err);
    toast.error(err.message);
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
             alt="art work logo"></img>

             <h1 className="heading">
                Sign in</h1>
             <p className="sub-heading">
                Connect with art, connect with your future</p>

             <div className="auth-inputs">
            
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
            placeholder="Password">
            </input>

            <div className="login-btn-space">
            <button 
            onClick={login}
            className="login-btn">
            <h1 className="btn-text-login">Sign in</h1>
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
            New to ArtWork? 
            <a 
            href="/register"
            className="join-now"
            onClick={() => navigate('/register')}
            >Join now</a></p>
            </div>
            </div>
        </div>
        

            
    );
} 
