import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { LDProvider } from "launchdarkly-react-client-sdk";
import "./index.css";
import App from "./App.tsx";

const context = {
  kind: "user",
  key: "user_ny",
  email: "ny@test.com",
  region: "us-east",
  location: "New York",
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LDProvider clientSideID="69a8cccec00e600a78491594" context={context}>
      <App />
    </LDProvider>
  </StrictMode>,
);
