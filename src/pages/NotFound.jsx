import { Link, useRouteError } from "react-router-dom";
import NotFoundImg from "../assets/NotFoundImg.svg";

import "../sass/NotFound.scss";

export default function NotFound() {
  const error = useRouteError();

  return (
    <div className="not-found-container">
        <div className="not-found-wrapper">
<img 
      src={NotFoundImg} 
      alt="Not found" 
      className="not-found-img" />

      <h1 className="heading-not-found">
      Page not found!
      </h1>
      <p className="not-found-page-text">
        {error?.statusText || "It seems you got lost around here..."}
      </p>
      <Link
        to="/"
        className="button-go-home"
      >
        Back to home
      </Link>
        </div>
    </div>
  );
}