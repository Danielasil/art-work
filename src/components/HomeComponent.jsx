import React from "react";
import "../sass/HomeComponent.scss";
import PostStatus from "./common/PostUpdate";

export default function HomeComponent({currentUser}) {
 return <div className="">
    <PostStatus 
    currentUser={currentUser}>
    </PostStatus></div>;
}