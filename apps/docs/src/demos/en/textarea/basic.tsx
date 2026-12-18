import type {TextAreaProps} from "@papple/react";

import {TextArea} from "@papple/react";

export function Basic(props: TextAreaProps) {
  return (
    <TextArea
      {...props}
      aria-label="Quick project update"
      className="h-32 w-96"
      placeholder="Share a quick project update..."
    />
  );
}
