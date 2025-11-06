import React from "react";
import Contacts from "../pages/Contacts";
import Topbar from "../components/common/Topbar/Topbar";

export default function ContactsLayout() {
    return (
        <div>
            <Topbar/>
            <Contacts/>
        </div>
    )
}