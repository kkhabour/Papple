import * as React from "react";
import {
  TextField,
  SearchField,
  NumberField,
  PasswordField,
  FileInput,
  ColorPicker,
  DatePicker,
  TimePicker,
  Slider,
  Switch,
  Checkbox,
  PhoneField,
  EmailField,
  URLField,
  CurrencyField,
  OTPInput,
  ConsentField,
  Form,
  Fieldset,
  FormField,
  RequiredMark,
  FieldError,
  HelpText,
  TextArea,
  RadioGroup,
  Select,
  MultiSelect,
  RangeSlider,
  CharacterCount,
  TagInput,
  DropZone,
  Rating,
  Autocomplete,
  DateRangePicker,
  SubmitButton,
} from "../../src/fields";

export function TextFieldDemo() {
  return (
    <div style={{ width: "16rem", maxWidth: "100%" }}>
      <TextField
        name="email"
        type="email"
        label="Email"
        placeholder="Enter your email"
        autoComplete="email"
      />
    </div>
  );
}

export function SearchFieldDemo() {
  return <SearchField label="Find a file" />;
}

export function NumberFieldDemo() {
  return <NumberField label="Quantity" />;
}

export function PasswordFieldDemo() {
  return <PasswordField label="Password" />;
}

export function FileInputDemo() {
  return <FileInput label="Attach a document" />;
}

export function ColorPickerDemo() {
  return <ColorPicker label="Accent color" />;
}

export function DatePickerDemo() {
  return <DatePicker label="Meeting date" />;
}

export function TimePickerDemo() {
  return <TimePicker label="Start time" />;
}

export function SliderDemo() {
  return <Slider label="Brightness" />;
}

export function SwitchDemo() {
  return <Switch label="Email updates" />;
}

export function CheckboxDemo() {
  return <Checkbox label="Remember my choice" />;
}

export function PhoneFieldDemo() {
  return <PhoneField label="Phone" />;
}

export function EmailFieldDemo() {
  return <EmailField label="Email address" />;
}

export function URLFieldDemo() {
  return <URLField label="Website" />;
}

export function CurrencyFieldDemo() {
  return <CurrencyField label="Amount (USD)" />;
}

export function OTPInputDemo() {
  return <OTPInput label="Verification code" />;
}

export function ConsentFieldDemo() {
  return <ConsentField label="I agree to the terms" />;
}

export function FormDemo() {
  return (
    <Form onSubmit={(e) => e.preventDefault()}>
      <input aria-label="Name" placeholder="First name" required />
      <button>Continue</button>
    </Form>
  );
}

export function FieldsetDemo() {
  return (
    <Fieldset>
      <legend>Delivery</legend>
      <label>
        <input type="checkbox" /> Express
      </label>
    </Fieldset>
  );
}

export function FormFieldDemo() {
  return (
    <FormField>
      Name
      <input name="name" />
    </FormField>
  );
}

export function RequiredMarkDemo() {
  return <RequiredMark></RequiredMark>;
}

export function FieldErrorDemo() {
  return <FieldError>Enter a valid email address.</FieldError>;
}

export function HelpTextDemo() {
  return <HelpText>Use at least eight characters.</HelpText>;
}

export function TextAreaDemo() {
  return <TextArea label="Your feedback" placeholder="How can we improve?" />;
}

export function RadioGroupDemo() {
  return (
    <RadioGroup label="Contact me by" items={["Email", "Phone", "Post"]} />
  );
}

export function SelectDemo() {
  return <Select label="Delivery" items={["Email", "Phone", "Post"]} />;
}

export function MultiSelectDemo() {
  return <MultiSelect label="Delivery" items={["Email", "Phone", "Post"]} />;
}

export function RangeSliderDemo() {
  return <RangeSlider max={200} />;
}

export function CharacterCountDemo() {
  const [v, set] = React.useState("New idea");
  return (
    <>
      <input
        aria-label="Title"
        value={v}
        maxLength={30}
        onChange={(e) => set(e.target.value)}
      />
      <CharacterCount text={v} max={30} />
    </>
  );
}

export function TagInputDemo() {
  return <TagInput label="Topics" />;
}

export function DropZoneDemo() {
  return <DropZone label="Choose files" />;
}

export function RatingDemo() {
  return <Rating label="How was the support?" />;
}

export function AutocompleteDemo() {
  return <Autocomplete label="Channel" items={["Email", "Phone", "Post"]} />;
}

export function DateRangePickerDemo() {
  return <DateRangePicker />;
}

export function SubmitButtonDemo() {
  return <SubmitButton>Save address</SubmitButton>;
}
