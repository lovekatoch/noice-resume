"use client";

import { forwardRef } from "react";

const CANVAS = "#0F1011";
const ACCENT = "#7170FF";
const INK = "#F7F8F8";
const INK_MUTED = "#8A8F98";
const BORDER = "rgba(255,255,255,0.08)";

interface RoastCategory {
  name: string;
  score: number;
  tip: string;
}

interface RoastData {
  overallScore: number;
  summary: string;
  roast: string;
  categories: RoastCategory[];
  oneTip: string;
}

function scoreColor(score: number): string {
  if (score >= 8) return "#68CC58";
  if (score >= 5) return "#F0BF00";
  return "#EB5757";
}

export const AIRoastShareCard = forwardRef<
  HTMLDivElement,
  { roastData: RoastData }
>(function AIRoastShareCard({ roastData }, ref) {
  return (
    <div
      ref={ref}
      style={{
        width: 1200,
        height: 630,
        background: CANVAS,
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        fontFamily: "'Inter Variable', Inter, system-ui, sans-serif",
        color: INK,
      }}
    >
      {/* Quiet accent glow from the top edge */}
      <div
        style={{
          position: "absolute",
          top: -320,
          left: 300,
          width: 600,
          height: 600,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(113,112,255,0.10) 0%, transparent 70%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 1,
          background: BORDER,
        }}
      />

      {/* Content */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          flex: 1,
          display: "flex",
          alignItems: "center",
          padding: "48px 64px",
          gap: 48,
        }}
      >
        {/* Left: Score */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 160,
              height: 160,
              borderRadius: "50%",
              background: `conic-gradient(${scoreColor(roastData.overallScore)} ${roastData.overallScore * 10}%, rgba(255,255,255,0.08) ${roastData.overallScore * 10}%)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}
          >
            <div
              style={{
                width: 130,
                height: 130,
                borderRadius: "50%",
                background: CANVAS,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span
                style={{
                  fontSize: 52,
                  fontWeight: 590,
                  color: scoreColor(roastData.overallScore),
                  lineHeight: 1,
                  letterSpacing: "-0.03em",
                  fontFamily: "'Inter Variable', Inter, sans-serif",
                }}
              >
                {roastData.overallScore}
              </span>
              <span
                style={{
                  fontSize: 18,
                  color: INK_MUTED,
                  fontWeight: 510,
                  fontFamily: "'Inter Variable', Inter, sans-serif",
                }}
              >
                / 10
              </span>
            </div>
          </div>
        </div>

        {/* Right: Quote + Roast */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          <div
            style={{
              fontSize: 34,
              lineHeight: 1.25,
              color: INK,
              fontWeight: 510,
              letterSpacing: "-0.03em",
              fontFamily: "'Inter Variable', Inter, sans-serif",
            }}
          >
            &ldquo;{roastData.summary}&rdquo;
          </div>

          <div
            style={{
              fontSize: 17,
              lineHeight: 1.55,
              color: "#D0D6E0",
              fontFamily: "'Inter Variable', Inter, sans-serif",
            }}
          >
            {roastData.roast}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "20px 64px 24px",
          borderTop: `1px solid ${BORDER}`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <svg width="20" height="20" viewBox="0 0 32 32" fill={ACCENT}>
            <rect x="4" y="4" width="24" height="24" rx="6" />
            <text
              x="16"
              y="21"
              textAnchor="middle"
              fill="#08090A"
              fontSize="16"
              fontWeight="bold"
            >
              N
            </text>
          </svg>
          <span
            style={{
              fontSize: 15,
              fontWeight: 590,
              color: INK,
              fontFamily: "'Inter Variable', Inter, sans-serif",
              letterSpacing: "-0.01em",
            }}
          >
            NoiceResume
          </span>
        </div>
        <span
          style={{
            fontSize: 14,
            color: "#62666D",
            fontWeight: 400,
            fontFamily: "'Inter Variable', Inter, sans-serif",
          }}
        >
          noiceresume.pages.dev
        </span>
      </div>
    </div>
  );
});
