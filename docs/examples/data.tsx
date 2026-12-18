import * as React from "react";
import {
  Table,
  ReviewTable,
  MetricCard,
  MetricGroup,
  TrendChip,
  NumberValue,
  ListBox,
  Calendar,
  Heatmap,
  FileTree,
  Kanban,
  TagList,
  Checklist,
  EmptyResults,
  AvatarList,
  DataSummary,
  DescriptionList,
  KeyValueTable,
  Leaderboard,
  ComparisonTable,
  DataList,
  Timeline,
  StatusList,
  ActivityFeed,
  EventLog,
} from "../../src/data";

export function TableDemo() {
  return (
    <Table
      headings={["Name", "Role"]}
      rows={[
        ["Noa", "Owner"],
        ["Sam", "Editor"],
      ]}
    />
  );
}

export function ReviewTableDemo() {
  return (
    <ReviewTable
      rows={[
        { id: "D1", label: "Blue notebook" },
        { id: "D2", label: "Green marker", blocked: true },
        { id: "D3", label: "Ink refill" },
      ]}
    />
  );
}

export function MetricCardDemo() {
  return (
    <MetricCard label="Active projects" value="24">
      4 added this week
    </MetricCard>
  );
}

export function MetricGroupDemo() {
  return <MetricGroup data={{ Drafts: 8, Published: 24, Archived: 2 }} />;
}

export function TrendChipDemo() {
  return <TrendChip percent={12.4} />;
}

export function NumberValueDemo() {
  return <NumberValue value={12945.5} currency="USD" />;
}

export function ListBoxDemo() {
  return <ListBox label="Stage" items={["Research", "Design", "Testing"]} />;
}

export function CalendarDemo() {
  return <Calendar label="Delivery date" />;
}

export function HeatmapDemo() {
  return <Heatmap values={[1, 3, 2, 8, 9, 6, 3, 2, 4, 7, 9, 8, 2, 1]} />;
}

export function FileTreeDemo() {
  return (
    <FileTree files={{ src: ["index.ts", "styles.css"], docs: ["guide.md"] }} />
  );
}

export function KanbanDemo() {
  return (
    <Kanban tasks={["Review copy", "Test theme"]} stages={["To do", "Done"]} />
  );
}

export function TagListDemo() {
  return <TagList items={["Research", "Design", "Testing"]} />;
}

export function ChecklistDemo() {
  return <Checklist items={["Research", "Design", "Testing"]} />;
}

export function EmptyResultsDemo() {
  return <EmptyResults query="old receipts" />;
}

export function AvatarListDemo() {
  return <AvatarList items={["Sara Hill", "Nina White"]} />;
}

export function DataSummaryDemo() {
  return <DataSummary values={[5, 10, 18]} />;
}

export function DescriptionListDemo() {
  return <DescriptionList data={{ Owner: "Amal", Region: "West" }} />;
}

export function KeyValueTableDemo() {
  return <KeyValueTable data={{ Drafts: 8, Published: 24, Archived: 2 }} />;
}

export function LeaderboardDemo() {
  return <Leaderboard data={{ Atlas: 99, Delta: 38, Forest: 73 }} />;
}

export function ComparisonTableDemo() {
  return (
    <ComparisonTable data={{ Storage: ["5 GB", "25 GB"], Seats: [2, 10] }} />
  );
}

export function DataListDemo() {
  return <DataList items={["Research", "Design", "Testing"]} />;
}

export function TimelineDemo() {
  return (
    <Timeline data={{ "09:00": "Created draft", "09:15": "Updated title" }} />
  );
}

export function StatusListDemo() {
  return <StatusList data={{ API: "Ready", Database: "Starting" }} />;
}

export function ActivityFeedDemo() {
  return (
    <ActivityFeed
      data={{ "09:00": "Created draft", "09:15": "Updated title" }}
    />
  );
}

export function EventLogDemo() {
  return (
    <EventLog data={{ "09:00": "Created draft", "09:15": "Updated title" }} />
  );
}
