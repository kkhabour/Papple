"use client";

import type {NativeQRPreviewTarget} from "./qr-preview-popover/target";
import type {DemoFrameSize} from "@/components/demo-frame";

import {cn} from "@papple/react";
import {useTheme} from "next-themes";

import {VideoPlayer} from "../video-player";

interface VideoPlayerViewBaseProps {
  /**
   * Video source URL used while the page is in light theme.
   */
  srcLight: string;
  /**
   * Video source URL used while the page is in dark theme.
   */
  srcDark: string;
  /**
   * Optional poster image URL. Forwarded verbatim to the underlying
   * VideoPlayer.
   */
  poster?: string;
  /**
   * Height of the video player in CSS pixels. Default matches the standard
   * docs grid row height so the QR button sits above the video at a
   * consistent offset.
   * @default 300
   */
  height?: number;
  /**
   * Width of the video player in CSS pixels. Defaults to the container width.
   */
  width?: number;
  /**
   * Either "auto" (play whenever the viewport intersects) or "manual"
   * (user-triggered). Forwarded to VideoPlayer.
   */
  playMode?: "auto" | "manual";
  /**
   * Whether to start playing as soon as the video is in view. Forwarded to
   * VideoPlayer.
   */
  autoPlay?: boolean;
  /**
   * Whether to show native HTML video controls. Forwarded to VideoPlayer.
   */
  controls?: boolean;
  /**
   * Kept for MDX compatibility. The QR preview button is not rendered because
   * Papple Native has no published demo app yet.
   */
  showQRCode?: boolean;
  /**
   * Optional extra class names applied to the outer wrapper.
   */
  className?: string;
  /**
   * Thickness of the demo frame around the video.
   * @default "md"
   */
  frameSize?: DemoFrameSize;
}

/**
 * Props for {@link VideoPlayerView}. The QR popover's `target` discriminator
 * is required at the wrapper level so every call site has to make a deliberate
 * choice between `"auto"`, `"home"`, and `"component"`.
 */
export type VideoPlayerViewProps = VideoPlayerViewBaseProps & NativeQRPreviewTarget;

/**
 * VideoPlayerView wraps the docs VideoPlayer with a "Scan to preview" popover
 * button anchored to the top-right corner. Used on every Native component
 * doc page and in release-notes demos.
 */
export const VideoPlayerView = (props: VideoPlayerViewProps) => {
  const {
    autoPlay,
    className,
    controls,
    frameSize,
    height = 300,
    playMode,
    poster,
    srcDark,
    srcLight,
    width,
  } = props;
  const {resolvedTheme} = useTheme();

  // Default to the light video during SSR (resolvedTheme is undefined until
  // mounted). The mismatch is acceptable because the video tag re-renders
  // immediately after hydration with the correct src.
  const videoSrc = resolvedTheme === "dark" ? srcDark : srcLight;

  return (
    <div className={cn("flex flex-col items-end gap-4", className)}>
      <VideoPlayer
        autoPlay={autoPlay}
        controls={controls}
        frameSize={frameSize}
        height={height}
        playMode={playMode}
        poster={poster}
        src={videoSrc}
        width={width}
      />
    </div>
  );
};
