import { useMemo } from "react";
import type { TFontSizes } from "bertin-designsystem";
import { useScreen } from "../../providers/Screen/hook";
import { appConfig } from "../../config/appConfig";

export function useComponentSizes() {
  const { fontSizes } = useFontsSizes();

  return {
    buttonSize: fontSizes.smallText,
    littleSpanSize: fontSizes.xSmallText,
    spanSize: fontSizes.smallText,
    labelSize: fontSizes.text,
    checkboxSize: fontSizes.text,
    tabSize: fontSizes.text,
    inputSize: fontSizes.text,
    switchSize: fontSizes.text,
    numberSelectSize: fontSizes.smallText,
    selectSize: fontSizes.text,
    tagSize: fontSizes.smallText,
    pickerSize: fontSizes.text,
    smallInputSize: fontSizes.smallText,
    bigTitleSize: fontSizes.bigtitle,
    largeTitleSize: fontSizes.largeTitle,
    normalTitleSize: fontSizes.normalTitle,
  };
}

function useFontsSizes() {
  const { screenMode } = useScreen();

  const fontSizes: TFontSizes = useMemo(() => {
    return appConfig.screen.fontSizesByMode[screenMode];
  }, [screenMode]);

  return {
    fontSizes,
  };
}
