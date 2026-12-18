"use client";

import {ScrollShadow} from "@papple/react";

import {cn} from "@/utils/cn";

import {usePreviewTab} from "../hooks";

import {PreviewContainer} from "./preview-container";
import {ThemeCodePanel} from "./theme-code-panel";

export const ThemeBuilderContent = () => {
  const {selectedTab} = usePreviewTab();
  const isComponentsTab = selectedTab === "components";

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-[1400px] flex-col">
      <ScrollShadow
        hideScrollBar
        visibility="none"
        className={cn(
          "flex min-h-0 w-full flex-1 flex-col rounded-2xl border border-border/50",
          isComponentsTab ? "overflow-scroll" : "overflow-hidden",
        )}
      >
        <div
          className={cn(
            "relative flex w-full",
            isComponentsTab
              ? "min-h-full items-start"
              : "min-h-0 flex-1 items-center justify-center",
          )}
        >
          <PreviewContainer />
          <ThemeCodePanel />
        </div>
      </ScrollShadow>
    </div>
  );
};
