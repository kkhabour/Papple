import {
  Button,
  Checkbox,
  Drawer,
  Switch,
  Tabs,
  TextField,
} from "../../packages/ui/lib/index.js";
import "../../packages/ui/styles.css";
import { labels, mount, panels } from "./fixture.jsx";

mount({
  Button: ({ disabled, activate }) => (
    <Button disabled={disabled} onClick={activate}>
      {labels.Button}
    </Button>
  ),
  Checkbox: ({ disabled }) => (
    <Checkbox disabled={disabled} label={labels.Checkbox} />
  ),
  Switch: ({ disabled }) => (
    <Switch disabled={disabled} label={labels.Switch} />
  ),
  TextField: ({ disabled }) => (
    <TextField
      disabled={disabled}
      label={labels.TextField}
      placeholder={labels.placeholder}
    />
  ),
  Tabs: () => <Tabs label={labels.Tabs} panels={panels} />,
  Drawer: () => (
    <Drawer label={labels.Drawer} closeLabel={labels.close}>
      {labels.description}
    </Drawer>
  ),
});
