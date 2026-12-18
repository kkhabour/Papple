import type {SpinnerProps} from "@papple/react";

import {Spinner} from "@papple/react";

export function SpinnerBasic(props: SpinnerProps) {
  return (
    <div className="flex items-center gap-4">
      <Spinner {...props} />
    </div>
  );
}
