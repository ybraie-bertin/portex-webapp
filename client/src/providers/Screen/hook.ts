import { useContext } from "react";
import { ScreenContext } from "./context";
import type { ScreenContextType } from "./types";

export const useScreen = (): ScreenContextType => {
  const context = useContext(ScreenContext);
  if (!context) {
    throw new Error("useScreen must be used within a ScreenProvider");
  }
  return context;
};
