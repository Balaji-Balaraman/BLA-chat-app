// src/context/UserContext.tsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { useData } from "@microsoft/teamsfx-react";
import { TeamsFxContext } from "../Context";

interface UserContextType {
  userName: string;
}

const UserContext = createContext<UserContextType>({ userName: "" });

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { teamsUserCredential } = useContext(TeamsFxContext);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const fetchUser = async () => {
      if (teamsUserCredential) {
        const info = await teamsUserCredential.getUserInfo();
        setUserName(info.displayName);
      }
    };
    fetchUser();
  }, [teamsUserCredential]);

  return (
    <UserContext.Provider value={{ userName }}>{children}</UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
