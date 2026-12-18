import type {ToggleButtonProps} from "@papple/react";

import {Heart} from "@gravity-ui/icons";
import {ToggleButton} from "@papple/react";

export function Basic(props: ToggleButtonProps) {
  return (
    <ToggleButton {...props}>
      <Heart />
      Like
    </ToggleButton>
  );
}
