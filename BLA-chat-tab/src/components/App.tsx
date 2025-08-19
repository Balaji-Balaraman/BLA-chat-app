// src/App.tsx
import {
  FluentProvider,
  teamsLightTheme,
  teamsDarkTheme,
  teamsHighContrastTheme,
  Spinner,
  tokens,
} from "@fluentui/react-components";
import {
  HashRouter as Router,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";
import { useTeamsUserCredential } from "@microsoft/teamsfx-react";
import Privacy from "./Privacy";
import TermsOfUse from "./TermsOfUse";
import Tab from "./Tab";
import { TeamsFxContext } from "./Context";
import config from "./sample/lib/config";
import "../index.css";

// Define custom themes with Neue Einstellung font
const customLightTheme = {
  ...teamsLightTheme,
  fontFamilyBase: "'Neue Einstellung', sans-serif",
  colorNeutralBackground3: "#eeeeee",
};

const customDarkTheme = {
  ...teamsDarkTheme,
  fontFamilyBase: "'Neue Einstellung', sans-serif",
};

const customHighContrastTheme = {
  ...teamsHighContrastTheme,
  fontFamilyBase: "'Neue Einstellung', sans-serif",
};

export default function App() {
  const { loading, theme, themeString, teamsUserCredential } =
    useTeamsUserCredential({
      initiateLoginEndpoint: config.initiateLoginEndpoint!,
      clientId: config.clientId!,
    });
  // Only log in development mode for debugging
  if (process.env.NODE_ENV === "development") {
    console.log("TAB_ENDPOINT:", import.meta.env.VITE_START_LOGIN_PAGE_URL);
  }

  return (
    <TeamsFxContext.Provider
      value={{ theme, themeString, teamsUserCredential }}
    >
      <FluentProvider
        theme={
          themeString === "dark"
            ? customDarkTheme
            : themeString === "contrast"
            ? customHighContrastTheme
            : customLightTheme
        }
        style={{ background: tokens.colorNeutralBackground3 }}
      >
        <Router>
          {loading ? (
            <Spinner style={{ margin: 100 }} />
          ) : (
            <Routes>
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/termsofuse" element={<TermsOfUse />} />
              <Route path="/tab" element={<Tab />} />
              <Route path="*" element={<Navigate to={"/tab"} />} />
            </Routes>
          )}
        </Router>
      </FluentProvider>
    </TeamsFxContext.Provider>
  );
}
