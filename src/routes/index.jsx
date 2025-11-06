import {createBrowserRouter,} from "react-router-dom";
import Login from "../pages/Login";
import Register from "../pages/Register";
import HomeLayout from "../layouts/HomeLayout";
import ProfileLayout from "../layouts/ProfileLayout";
import ContactsLayout from "../layouts/ContactsLayout";
import ConnectionLayout from "../layouts/ConnectionLayout";
import ArticlePage from "../pages/Article";
import NotFound from "../pages/NotFound";

export const router = createBrowserRouter([
   {
    path: "/",
    element: <Login />,
    errorElement: <NotFound />,
  },
  {
    path: "/register",
    element: <Register />,
    errorElement: <NotFound />,
  },
  {
    path: "/home",
    element: <HomeLayout />,
    errorElement: <NotFound />,
  },
  {
    path: "/profile",
    element: <ProfileLayout />,
    errorElement: <NotFound />,
  },
  {
    path: "/connections",
    element: <ConnectionLayout />,
    errorElement: <NotFound />,
  },
  {
    path: "/contacts",
    element: <ContactsLayout />,
    errorElement: <NotFound />,
  },
  {
    path: "/article",
    element: <ArticlePage />,
    errorElement: <NotFound />,
  },
     {
    path: "*",
    element: <NotFound />,
  },
])