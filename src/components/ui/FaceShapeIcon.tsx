import React from "react";
import type { QuizFaceShape } from "@/types/hairstyle";

interface FaceShapeIconProps {
  shape: QuizFaceShape;
  className?: string;
}

/**
 * Original minimal geometric face-shape line illustrations.
 */
export function FaceShapeIcon({
  shape,
  className = "h-14 w-12",
}: FaceShapeIconProps) {
  const stroke = "currentColor";

  const pathByShape: Record<QuizFaceShape, React.ReactNode> = {
    oval: (
      <ellipse
        cx="32"
        cy="36"
        rx="18"
        ry="24"
        fill="none"
        stroke={stroke}
        strokeWidth="2.4"
      />
    ),
    round: (
      <circle
        cx="32"
        cy="36"
        r="20"
        fill="none"
        stroke={stroke}
        strokeWidth="2.4"
      />
    ),
    square: (
      <path
        d="M14 20 C14 14 20 12 32 12 C44 12 50 14 50 20 L50 44 C50 53 43 58 32 58 C21 58 14 53 14 44 Z"
        fill="none"
        stroke={stroke}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    ),
    oblong: (
      <rect
        x="17"
        y="9"
        width="30"
        height="54"
        rx="14"
        fill="none"
        stroke={stroke}
        strokeWidth="2.4"
      />
    ),
    heart: (
      <path
        d="M14 24 C14 15 22 12 32 12 C42 12 50 15 50 24 C50 38 40 48 32 59 C24 48 14 38 14 24 Z"
        fill="none"
        stroke={stroke}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    ),
    diamond: (
      <path
        d="M32 11 L49 34 L32 60 L15 34 Z"
        fill="none"
        stroke={stroke}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    ),
    unsure: (
      <>
        <ellipse
          cx="32"
          cy="36"
          rx="18"
          ry="23"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        <text
          x="32"
          y="42"
          textAnchor="middle"
          fontSize="20"
          fontWeight="600"
          fill="currentColor"
        >
          ?
        </text>
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 64 72"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {pathByShape[shape]}
      {shape !== "unsure" && (
        <>
          <line
            x1="22"
            y1="30"
            x2="26"
            y2="30"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.45"
          />
          <line
            x1="38"
            y1="30"
            x2="42"
            y2="30"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.45"
          />
        </>
      )}
    </svg>
  );
}
