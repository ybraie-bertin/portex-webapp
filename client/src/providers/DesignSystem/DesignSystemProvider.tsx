import { DesignSystemProvider } from "bertin-designsystem";
import { useTheme } from "../Theme/hook";
import { useComponentSizes } from "../../hooks/ComponentSizes/useComponentSizes";

export default function DesignSystemSyncProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { theme } = useTheme();
  const sizes = useComponentSizes();

  return (
    <DesignSystemProvider
      value={{
        sizes: {
          bigTitle: sizes.bigTitleSize,
          button: sizes.buttonSize,
          checkbox: sizes.checkboxSize,
          input: sizes.inputSize,
          label: sizes.labelSize,
          largeTitle: sizes.largeTitleSize,
          littleSpan: sizes.littleSpanSize,
          numberSelect: sizes.numberSelectSize,
          picker: sizes.pickerSize,
          select: sizes.selectSize,
          smallInput: sizes.smallInputSize,
          span: sizes.spanSize,
          switch: sizes.switchSize,
          tab: sizes.tabSize,
          tag: sizes.tagSize,
          normalTitle: sizes.normalTitleSize,
        },
        theme,
      }}
    >
      {children}
    </DesignSystemProvider>
  );
}
