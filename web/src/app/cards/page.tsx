import type { Metadata } from "next";
import LayerPage from "@/components/LayerPage";
import { layers } from "@/content/layers";

export const metadata: Metadata = { title: "Knowledge Cards · 知識卡" };

export default function CardsPage() {
  return <LayerPage layer={layers[1]} />;
}
