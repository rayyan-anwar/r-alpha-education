import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "R-Alpha Education | Learn. Prepare. Apply. Grow.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "68px 76px",
          color: "#f7f3e9",
          background:
            "radial-gradient(circle at 82% 22%, rgba(181,139,80,.22), transparent 30%), linear-gradient(135deg, #101a2b 0%, #17263a 58%, #0c1422 100%)",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <svg width="88" height="68" viewBox="0 0 100 72" fill="none">
            <path
              d="M5 36C5 8 31 1 50 25S95 64 95 36 69 1 50 25 5 64 5 36Z"
              stroke="#d8b77b"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ fontSize: 29, fontWeight: 700, letterSpacing: 2.5 }}>
              R-ALPHA
            </div>
            <div style={{ fontSize: 18, color: "#d8b77b", letterSpacing: 5 }}>
              EDUCATION
            </div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 920 }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 66, lineHeight: 1.08, fontWeight: 700, letterSpacing: -2 }}>
            <span>Learn. Prepare.</span>
            <span>Apply. Grow.</span>
          </div>
          <div style={{ fontSize: 27, lineHeight: 1.4, color: "#d7dfeb", maxWidth: 850 }}>
            Discover learning resources, prepare for exams and explore education and career opportunities.
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid rgba(216,183,123,.42)", paddingTop: 22 }}>
          <div style={{ fontSize: 18, letterSpacing: 3, color: "#d8b77b" }}>
            LEARN WITH PURPOSE
          </div>
          <div style={{ fontSize: 18, color: "#c6cfdb" }}>
            r-alpha-education.vercel.app
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
