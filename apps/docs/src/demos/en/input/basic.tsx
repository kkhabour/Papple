import type {InputProps} from "@papple/react";

import {Input} from "@papple/react";

export function Basic(props: InputProps) {
  return <Input {...props} aria-label="Name" className="w-64" placeholder="Enter your name" />;
}
