import type { TFontSizes, TScreenMode } from "bertin-designsystem";

export const appConfig = {
  appName: "Bertin Starter",
  socket: {
    url: import.meta.env.VITE_SERVER_URL?.trim() || null,
    port: 3015,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
    transports: ["websocket"] as const,
  },
  screen: {
    fontSizesByMode: {
      laptop: {
        bigtitle: "xxxxlarge",
        largeTitle: "xxlarge",
        normalTitle: "large",
        title: "xlarge",
        text: "large",
        smallText: "normal",
        xSmallText: "small",
      },
      tablet: {
        bigtitle: "xxxxlarge",
        largeTitle: "xlarge",
        normalTitle: "large",
        title: "xlarge",
        text: "large",
        smallText: "normal",
        xSmallText: "small",
      },
      mobile: {
        bigtitle: "xxlarge",
        largeTitle: "xlarge",
        normalTitle: "large",
        title: "large",
        text: "normal",
        smallText: "small",
        xSmallText: "xsmall",
      },
      "tablet-vertical": {
        bigtitle: "xxxxlarge",
        largeTitle: "xlarge",
        normalTitle: "large",
        title: "xlarge",
        text: "large",
        smallText: "normal",
        xSmallText: "small",
      },
    } satisfies Record<TScreenMode, TFontSizes>,
  },
};
