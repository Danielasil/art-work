import React from "react";
import ArticleComponent from "../components/ArticleComponent";
import Topbar from "../components/common/Topbar/Topbar";

export default function ArticlePage() {
    return (
        <div>
             <Topbar/>
            <ArticleComponent />
        </div>
    );
}