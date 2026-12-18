import * as React from "react";
import {
  Badge,
  Card,
  Stack,
  Grid,
  Container,
  Panel,
  Heading,
  Text,
  Kbd,
  Code,
  Quote,
  Banner,
  Link,
  Chip,
  Avatar,
  AvatarGroup,
  Divider,
  Spacer,
  Alert,
  EmptyState,
  Skeleton,
  Spinner,
  Progress,
  Meter,
  Tooltip,
  Disclosure,
  Accordion,
  Toast,
  Dialog,
  Popover,
  Drawer,
} from "../../src/foundation";

export function BadgeDemo() {
  return <Badge>Published</Badge>;
}

export function CardDemo() {
  return (
    <Card>
      <strong>Design review</strong>
      <div>Thursday at 2 PM</div>
    </Card>
  );
}

export function StackDemo() {
  return (
    <Stack>
      <span>Inbox</span>
      <span>Archived</span>
    </Stack>
  );
}

export function GridDemo() {
  return (
    <Grid>
      <span>Project</span>
      <span>Owner</span>
    </Grid>
  );
}

export function ContainerDemo() {
  return <Container>Project settings</Container>;
}

export function PanelDemo() {
  return <Panel>Notifications are muted until Monday.</Panel>;
}

export function HeadingDemo() {
  return <Heading>Account details</Heading>;
}

export function TextDemo() {
  return <Text>Your changes are private.</Text>;
}

export function KbdDemo() {
  return <Kbd>Ctrl</Kbd>;
}

export function CodeDemo() {
  return <Code>npm run dev</Code>;
}

export function QuoteDemo() {
  return <Quote>Good design makes a choice easier.</Quote>;
}

export function BannerDemo() {
  return <Banner>Scheduled maintenance starts at 10 PM UTC.</Banner>;
}

export function LinkDemo() {
  return (
    <Link href="https://github.com/kkhabour/Papple">Papple on GitHub</Link>
  );
}

export function ChipDemo() {
  const [off, set] = React.useState(false);
  return (
    <Chip onRemove={() => set(!off)}>{off ? "Restore filter" : "Unread"}</Chip>
  );
}

export function AvatarDemo() {
  return <Avatar name="Maya Ellis" />;
}

export function AvatarGroupDemo() {
  return (
    <AvatarGroup
      names={["Jess Li", "Mina Hall", "Luca Lee", "Jules Hart"]}
      limit={3}
    />
  );
}

export function DividerDemo() {
  return (
    <div style={{ width: 220 }}>
      Inbox
      <Divider />
      Archive
    </div>
  );
}

export function SpacerDemo() {
  return (
    <div style={{ display: "flex" }}>
      Alpha
      <Spacer size={48} />
      Beta
    </div>
  );
}

export function AlertDemo() {
  return <Alert>Upload paused. Check your connection.</Alert>;
}

export function EmptyStateDemo() {
  return (
    <EmptyState title="No results">
      Clear the filters to see all orders.
    </EmptyState>
  );
}

export function SkeletonDemo() {
  return <Skeleton width={190} height={42} />;
}

export function SpinnerDemo() {
  return <Spinner label="Saving" />;
}

export function ProgressDemo() {
  return <Progress label="Uploading" value={68} />;
}

export function MeterDemo() {
  return <Meter label="Storage" value={68} />;
}

export function TooltipDemo() {
  return <Tooltip label="Save locally">Save</Tooltip>;
}

export function DisclosureDemo() {
  return (
    <Disclosure label="Shipping time">Allow two business days.</Disclosure>
  );
}

export function AccordionDemo() {
  return (
    <Accordion
      sections={{
        "How do I start?": "Run npm ci.",
        "How do I test?": "Run npm test.",
      }}
    />
  );
}

export function ToastDemo() {
  const [n, set] = React.useState(0);
  return (
    <>
      <button onClick={() => set(n + 1)}>Save changes</button>
      <Toast key={n} message={n ? "Changes saved" : ""} />
    </>
  );
}

export function DialogDemo() {
  return <Dialog label="View details">The draft was saved yesterday.</Dialog>;
}

export function PopoverDemo() {
  return <Popover label="View details">The draft was saved yesterday.</Popover>;
}

export function DrawerDemo() {
  return <Drawer label="View details">The draft was saved yesterday.</Drawer>;
}
