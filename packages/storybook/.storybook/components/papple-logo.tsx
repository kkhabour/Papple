import React from "react";

interface PappleLogoProps {
  className?: string;
  size?: number;
  height?: number;
  width?: number;
}

export function PappleLogo({className, height, size = 26, width}: PappleLogoProps) {
  // Keep the original 140:44 box so header layout numbers stay identical
  const aspectRatio = 140 / 44;
  const svgHeight = height || size;
  const svgWidth = width || Math.round(svgHeight * aspectRatio);

  return (
    <>
      <svg
        aria-hidden="true"
        className={className}
        fill="none"
        height={svgHeight}
        viewBox="0 0 140 44"
        width={svgWidth}
        xmlns="http://www.w3.org/2000/svg"
      >
        <g transform="translate(-4 -2.6) scale(1.2)">
          <path
            clipRule="evenodd"
            d="M4 13Q4 5 12 5h11a12 12 0 1 1 0 24h-6V17l-13 7ZM17 14h6a3.5 3.5 0 0 1 0 7h-6Z"
            fill="currentColor"
            fillRule="evenodd"
            mask="url(#papple-mark-mask)"
          />
          <path d="M4 21 17 14v16l-9 6q-4 2-4-2Z" fill="currentColor" />
        </g>
        <defs>
          <mask height="40" id="papple-mark-mask" maskUnits="userSpaceOnUse" width="40" x="0" y="0">
            <rect fill="#fff" height="40" width="40" />
            <path
              d="M4 21 17 14v16l-9 6q-4 2-4-2Z"
              fill="#000"
              stroke="#000"
              strokeLinejoin="round"
              strokeWidth="1.6"
            />
          </mask>
        </defs>
        <path
          d="M45.2 15.2V39M45.2 23a5.6 5.6 0 1 1 0 .01ZM74.5 23a5.6 5.6 0 1 0 -11.2 0a5.6 5.6 0 1 0 11.2 0ZM74.5 15.2V30.8M81.4 15.2V39M81.4 23a5.6 5.6 0 1 1 0 .01ZM99.5 15.2V39M99.5 23a5.6 5.6 0 1 1 0 .01ZM117.7 8V30.8M124.6 23h11.2a5.6 5.6 0 1 0 -1.64 3.96"
          stroke="currentColor"
          strokeWidth="4.4"
        />
      </svg>
      <span
        className="sr-only"
        style={{
          borderWidth: 0,
          clip: "rect(0, 0, 0, 0)",
          height: "1px",
          margin: "-1px",
          overflow: "hidden",
          padding: "0",
          position: "absolute",
          whiteSpace: "nowrap",
          width: "1px",
        }}
      >
        Papple
      </span>
    </>
  );
}
