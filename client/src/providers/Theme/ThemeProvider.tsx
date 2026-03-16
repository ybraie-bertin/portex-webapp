import { useEffect, useState } from "react";
import { ThemeContext } from "./context";
import type { TTheme } from "bertin-designsystem";

export default function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, _setTheme] = useState<TTheme>("bertin");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme }}>{children}</ThemeContext.Provider>
  );
}
