import { useContext, useState } from "react";
import { Welcome } from "./sample/Welcome";
import { TeamsFxContext } from "./Context";
import config from "./sample/lib/config";
// import ChatUI from "./sample/ChatUi";
// import ChatComponent from "./Chat/askOpenAI";
import ChatSection from "./ChatSection/ChatSection";
import TeamsAuthExample from "./TeamsAuthExample";
import AuthDebugger from "./AuthDebugger";
import { Button, ToggleButton } from "@fluentui/react-components";
// import { bids } from "./data/bids";
// import { BidCard } from "./BidCard";

const showFunction = Boolean(config.apiName);

export default function Tab() {
  const { themeString } = useContext(TeamsFxContext);
  const [showDebugger, setShowDebugger] = useState(false);

  console.log("Current theme:", "themeString");

  return (
    <div
      className={
        themeString === "default"
          ? "light"
          : themeString === "dark"
          ? "dark"
          : "contrast"
      }
    >
      {/* Main Content */}
      <div style={{ marginTop: showDebugger ? "60px" : "0" }}>
        {/* <Welcome showFunction={showFunction} /> */}
        {/* <ChatUI /> */}
        <ChatSection />
        {/* <TeamsAuthExample /> */}
      </div>
    </div>
  );
}
