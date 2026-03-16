import React, { useEffect, useMemo, useState } from "react";
import { ScreenContext } from "./context";
import { determineScreenMode } from "./utils";

export default function ScreenProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const getWindowSize = () => ({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  const [{ width, height }, setSize] = useState(getWindowSize());

  useEffect(() => {
    const onResize = () => {
      const { width, height } = getWindowSize();
      setSize((prev) =>
        prev.width !== width || prev.height !== height
          ? { width, height }
          : prev,
      );
    };

    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    document.body.classList.add("AnimationOff");
  }, []);

  const screenMode = useMemo(
    () => determineScreenMode(width, height),
    [width, height],
  );

  const contextValue = useMemo(
    () => ({ screenMode, screenWidth: width, screenHeight: height }),
    [screenMode, width, height],
  );

  return (
    <ScreenContext.Provider value={contextValue}>
      {children}
    </ScreenContext.Provider>
  );
}
