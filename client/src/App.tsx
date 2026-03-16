import { useEffect } from "react";
import "./App.css";
import "bertin-designsystem/styles/global.css";
import "bertin-designsystem/styles/themes.css";
import "bertin-designsystem/dist/styles/overrides/Global.css";
import "bertin-designsystem/dist/styles/overrides/Modal.css";
import "bertin-designsystem/dist/styles/overrides/Popover.css";
import "bertin-designsystem/dist/styles/overrides/Tabs.css";
import "bertin-designsystem/dist/styles/overrides/InputsPickers.css";
import "bertin-designsystem/dist/styles/overrides/InputsSelects.css";
import "bertin-designsystem/dist/styles/overrides/Tables.css";
import "bertin-designsystem/dist/styles/overrides/Sider.css";
import "bertin-designsystem/dist/styles/overrides/Carrousel.css";
import { App as AntdApp, ConfigProvider } from "antd";
import SocketProvider from "./providers/Socket/SocketProvider.js";
import { appConfig } from "./config/appConfig.js";
import ThemeProvider from "./providers/Theme/ThemeProvider.js";
import DesignSystemSyncProvider from "./providers/DesignSystem/DesignSystemProvider.js";
import { AppLabel, AppPanel, AppSeparator } from "bertin-designsystem";
import ScreenProvider from "./providers/Screen/ScreenProvider.js";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";

function BaseProviders({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    document.title = appConfig.appName;
  }, []);

  return (
    <AntdApp>
      <ConfigProvider>
        <SocketProvider>
          <ScreenProvider>
            <ThemeProvider>
              <DesignSystemSyncProvider>{children}</DesignSystemSyncProvider>
            </ThemeProvider>
          </ScreenProvider>
        </SocketProvider>
      </ConfigProvider>
    </AntdApp>
  );
}

export default function App() {
  return (
    <BaseProviders>
      <AppPanel defaultFull defaultPadding>
        <AppLabel block labelVariant="largeTitle">
          {appConfig.appName}
        </AppLabel>
        <AppSeparator />
        <AppLabel block>To configure, you can edit:</AppLabel>
        <ul>
          <li>
            <AppLabel>
              <FontAwesomeIcon icon={faArrowRight} style={{ opacity: 0.5 }} />{" "}
              client/src/config/appConfig.ts
            </AppLabel>
          </li>
          <li>
            <AppLabel>
              <FontAwesomeIcon icon={faArrowRight} style={{ opacity: 0.5 }} />{" "}
              .env
            </AppLabel>
          </li>
        </ul>
      </AppPanel>
    </BaseProviders>
  );
}
