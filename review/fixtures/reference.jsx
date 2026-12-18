import {
  Button,
  Checkbox,
  Drawer,
  Input,
  Label,
  Switch,
  Tabs,
  TextField,
} from "@heroui/react";
import "./reference.css";
import { labels, mount, panels } from "./fixture.jsx";

mount({
  Button: ({ disabled, activate }) => (
    <Button isDisabled={disabled} onPress={activate}>
      {labels.Button}
    </Button>
  ),
  Checkbox: ({ disabled }) => (
    <Checkbox isDisabled={disabled}>
      <Checkbox.Content>
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
        {labels.Checkbox}
      </Checkbox.Content>
    </Checkbox>
  ),
  Switch: ({ disabled }) => (
    <Switch isDisabled={disabled}>
      <Switch.Content>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        <Label>{labels.Switch}</Label>
      </Switch.Content>
    </Switch>
  ),
  TextField: ({ disabled }) => (
    <TextField isDisabled={disabled}>
      <Label>{labels.TextField}</Label>
      <Input placeholder={labels.placeholder} />
    </TextField>
  ),
  Tabs: () => (
    <Tabs>
      <Tabs.ListContainer>
        <Tabs.List aria-label={labels.Tabs}>
          {Object.keys(panels).map((name) => (
            <Tabs.Tab id={name} key={name}>
              {name}
              <Tabs.Indicator />
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs.ListContainer>
      {Object.entries(panels).map(([name, content]) => (
        <Tabs.Panel id={name} key={name}>
          {content}
        </Tabs.Panel>
      ))}
    </Tabs>
  ),
  Drawer: () => (
    <Drawer>
      <Button>{labels.Drawer}</Button>
      <Drawer.Backdrop>
        <Drawer.Content placement="right">
          <Drawer.Dialog>
            <Drawer.Header>
              <Drawer.Heading>{labels.Drawer}</Drawer.Heading>
            </Drawer.Header>
            <Drawer.Body>{labels.description}</Drawer.Body>
            <Drawer.Footer>
              <Button slot="close">{labels.close}</Button>
            </Drawer.Footer>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  ),
});
