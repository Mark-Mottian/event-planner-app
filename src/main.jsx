/*
  This file is the React entry point.
  It loads global styles, wraps the app with shared context,
  and mounts the full application into the root HTML element.
*/
import React from "react";
import ReactDOM from "react-dom/client";

/*
  <=== Global Styles ===>
  Bootstrap is loaded first so custom CSS can override it where needed.
*/
import "bootstrap/dist/css/bootstrap.min.css";

import App from "./App";
import "./index.css";
import { AppProvider } from "./context/AppContext";

/*
  <=== App Mounting ===>
  AppProvider makes shared user and event data available everywhere.
  StrictMode helps expose common development issues early.
*/
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </React.StrictMode>
);
