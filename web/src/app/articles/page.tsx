import type { Metadata } from "next";
import LayerPage from "@/components/LayerPage";
import { layers } from "@/content/layers";

export const metadata: Metadata = { title: "Articles · 專題文章" };

export default function ArticlesPage() {
  return <LayerPage layer={layers[0]} />;
}
