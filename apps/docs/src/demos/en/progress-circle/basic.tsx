import type {ProgressCircleProps} from "@papple/react";

import {ProgressCircle} from "@papple/react";

export function Basic(props: ProgressCircleProps) {
  return (
    <ProgressCircle {...props} aria-label="Loading">
      <ProgressCircle.Track>
        <ProgressCircle.TrackCircle />
        <ProgressCircle.FillCircle />
      </ProgressCircle.Track>
    </ProgressCircle>
  );
}
