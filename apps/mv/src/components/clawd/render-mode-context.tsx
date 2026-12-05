import React, { createContext, useContext } from "react";

export type ClawdRenderMode = "2d" | "3d";

const ClawdRenderModeContext = createContext<ClawdRenderMode>("2d");

export const ClawdRenderModeProvider: React.FC<{
  mode: ClawdRenderMode;
  children: React.ReactNode;
}> = ({ mode, children }) => (
  <ClawdRenderModeContext.Provider value={mode}>
    {children}
  </ClawdRenderModeContext.Provider>
);

export function useClawdRenderMode(): ClawdRenderMode {
  return useContext(ClawdRenderModeContext);
}
