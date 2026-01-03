// import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App.jsx";
import "./index.css";
import "remixicon/fonts/remixicon.css";

import { UserProvider } from "./context/user.context";

createRoot(document.getElementById("root")).render(
  // StrictMode dev me double render karta hai (socket apps me off rakhna better)
  // <React.StrictMode>
  <BrowserRouter>
    <UserProvider>
      <App />
    </UserProvider>
  </BrowserRouter>
  // </React.StrictMode>
);
