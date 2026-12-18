"use client";

import type {ColorAreaProps} from "@papple/react";

import {ColorArea} from "@papple/react";

export function ColorAreaBasic(props: ColorAreaProps) {
  return (
    <ColorArea {...props} defaultValue="rgb(116, 52, 255)">
      <ColorArea.Thumb />
    </ColorArea>
  );
}
