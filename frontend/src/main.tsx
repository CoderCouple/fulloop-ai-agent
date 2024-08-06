// import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "@src/App.tsx";

const root = ReactDOM.createRoot(document.getElementById("root")!);

if (window.performance) {
  if (performance.navigation.type === performance.navigation.TYPE_RELOAD) {
    sessionStorage.setItem('isReloaded', 'true');
  }
}

root.render(
  // <React.StrictMode>
  <App />
  // </React.StrictMode>
);
