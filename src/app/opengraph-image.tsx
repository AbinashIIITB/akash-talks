import { ImageResponse } from "next/og";
export const alt = "Akash Talks — IEM and UEM admission guides";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
 return new ImageResponse(<div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", background: "#ffffff", color: "#142033", padding: "70px" }}><div style={{ display: "flex", alignItems: "center", gap: "20px", fontSize: 32, fontWeight: 700 }}><div style={{ width: 36, height: 36, background: "#f6c804" }} />Akash Talks</div><div style={{ display: "flex", flexDirection: "column", gap: "24px" }}><div style={{ fontSize: 76, lineHeight: 1.1, fontWeight: 700 }}>Your IEM & UEM admission guide.</div><div style={{ fontSize: 29, color: "#475569" }}>Courses · Fees · IEMJEE · IEMCET · Campus decisions</div></div><div style={{ fontSize: 22, color: "#475569" }}>Independent guidance. Official sources. akashtalks.in</div></div>, size);
}
