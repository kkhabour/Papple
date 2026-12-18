import type {TextFieldProps} from "@papple/react";

import {Input, Label, TextField} from "@papple/react";

export function Basic(props: TextFieldProps) {
  return (
    <TextField {...props} className="w-full max-w-64" name="email" type="email">
      <Label>Email</Label>
      <Input placeholder="Enter your email" />
    </TextField>
  );
}
