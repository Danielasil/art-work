import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

import {createBrowserRouter, RouterProvider,} from "react-router-dom";
import { router } from './routes';
import {app} from "./firebaseConfig";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '@ant-design/v5-patch-for-react-19';
import 'quill/dist/quill.snow.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router}/> 
    <ToastContainer></ToastContainer>
  </StrictMode>,
)
