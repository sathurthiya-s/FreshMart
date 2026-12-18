import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

import { Auth0Provider } from "@auth0/auth0-react";

createRoot(document.getElementById("root")).render(
  <StrictMode>
<Auth0Provider
  domain="dev-skzio0fxqx0308pj.us.auth0.com"
  clientId="A27KwjdLjDbv2GJmu6HhkgReN82manYK"
  authorizationParams={{
    redirect_uri: `${window.location.origin}/auth/callback`,
    audience: "https://freshmart-api"
  }}
  cacheLocation="localstorage"
>
  <App />
</Auth0Provider>
  </StrictMode>
);