import { ImageResponse } from "next/og";
import { getContent } from "@/lib/cms/content";
import type { OgImageContent } from "@/content/cms/og-image.defaults";
export const alt = "Akash Talks — IEM and UEM admission guides";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-dynamic";
export default async function Image() {
 const c = await getContent<OgImageContent>("og-image");
 return new ImageResponse(<div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", background: c.background, color: c.textColor, padding: "70px" }}><div style={{ display: "flex", alignItems: "center", gap: "20px", fontSize: 32, fontWeight: 700 }}><div style={{ width: 36, height: 36, background: c.accentColor }} />{c.brand}</div><div style={{ display: "flex", flexDirection: "column", gap: "24px" }}><div style={{ fontSize: 76, lineHeight: 1.1, fontWeight: 700 }}>{c.headline}</div><div style={{ fontSize: 29, color: c.mutedColor }}>{c.subline}</div></div><div style={{ fontSize: 22, color: c.mutedColor }}>{c.footer}</div></div>, size);
}
