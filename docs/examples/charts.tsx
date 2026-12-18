import * as React from "react";
import {
  LineChart,
  Sparkline,
  AreaChart,
  BarChart,
  ColumnChart,
  PieChart,
  DonutChart,
  RadarChart,
  FunnelChart,
  LollipopChart,
  WaterfallChart,
  Histogram,
  ScatterPlot,
  BubbleChart,
  StackedBarChart,
  GroupedBarChart,
  SlopeChart,
  GaugeChart,
  BulletChart,
  CandlestickChart,
} from "../../src/charts";

export function LineChartDemo() {
  return (
    <>
      <LineChart label="Visits" values={[12, 29, 17, 38, 31, 52, 44, 65]} />
    </>
  );
}

export function SparklineDemo() {
  return (
    <>
      <Sparkline label="Visits" values={[12, 29, 17, 38, 31, 52, 44, 65]} />
    </>
  );
}

export function AreaChartDemo() {
  return (
    <>
      <AreaChart label="Visits" values={[12, 29, 17, 38, 31, 52, 44, 65]} />
    </>
  );
}

export function BarChartDemo() {
  return (
    <>
      <BarChart label="Visits" values={[12, 29, 17, 38, 31, 52, 44, 65]} />
    </>
  );
}

export function ColumnChartDemo() {
  return (
    <>
      <ColumnChart label="Visits" values={[12, 29, 17, 38, 31, 52, 44, 65]} />
    </>
  );
}

export function PieChartDemo() {
  return (
    <>
      <PieChart label="Visits" values={[48, 24, 18, 10]} />
    </>
  );
}

export function DonutChartDemo() {
  return (
    <>
      <DonutChart label="Visits" values={[48, 24, 18, 10]} />
    </>
  );
}

export function RadarChartDemo() {
  return (
    <>
      <RadarChart label="Visits" values={[12, 29, 17, 38, 31, 52, 44, 65]} />
    </>
  );
}

export function FunnelChartDemo() {
  return (
    <>
      <FunnelChart label="Visits" values={[82, 67, 46, 29]} />
    </>
  );
}

export function LollipopChartDemo() {
  return (
    <>
      <LollipopChart label="Visits" values={[12, 29, 17, 38, 31, 52, 44, 65]} />
    </>
  );
}

export function WaterfallChartDemo() {
  return (
    <>
      <WaterfallChart label="Visits" values={[24, 12, -5, 8, -9, 19]} />
    </>
  );
}

export function HistogramDemo() {
  return (
    <>
      <Histogram label="Visits" values={[12, 29, 17, 38, 31, 52, 44, 65]} />
    </>
  );
}

export function ScatterPlotDemo() {
  return (
    <>
      <ScatterPlot
        label="Sample observations"
        points={[
          [2, 5, 38],
          [4, 7, 17],
          [5, 3, 87],
          [7, 8, 55],
          [3, 4, 56],
        ]}
      />
    </>
  );
}

export function BubbleChartDemo() {
  return (
    <>
      <BubbleChart
        label="Sample observations"
        points={[
          [2, 5, 38],
          [4, 7, 17],
          [5, 3, 87],
          [7, 8, 55],
          [3, 4, 56],
        ]}
      />
    </>
  );
}

export function StackedBarChartDemo() {
  return (
    <>
      <StackedBarChart
        label="Drafts and published posts"
        pairs={[
          [12, 24],
          [21, 6],
          [8, 17],
          [14, 30],
        ]}
      />
    </>
  );
}

export function GroupedBarChartDemo() {
  return (
    <>
      <GroupedBarChart
        label="Drafts and published posts"
        pairs={[
          [12, 24],
          [21, 6],
          [8, 17],
          [14, 30],
        ]}
      />
    </>
  );
}

export function SlopeChartDemo() {
  return (
    <>
      <SlopeChart
        label="Drafts and published posts"
        pairs={[
          [12, 24],
          [21, 6],
          [8, 17],
          [14, 30],
        ]}
      />
    </>
  );
}

export function GaugeChartDemo() {
  return (
    <>
      <GaugeChart label="Storage used" value={68} />
    </>
  );
}

export function BulletChartDemo() {
  return (
    <>
      <BulletChart label="Completion" value={68} target={82} />
    </>
  );
}

export function CandlestickChartDemo() {
  return (
    <>
      <CandlestickChart
        label="Sample price"
        candles={[
          [20, 26, 13, 24],
          [24, 30, 18, 19],
          [19, 32, 17, 28],
          [28, 34, 24, 31],
          [31, 33, 18, 20],
        ]}
      />
    </>
  );
}
