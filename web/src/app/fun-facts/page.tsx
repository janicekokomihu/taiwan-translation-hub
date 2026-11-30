import type { Metadata } from "next";
import LayerPage from "@/components/LayerPage";
import { layers } from "@/content/layers";

export const metadata: Metadata = { title: "Fun Facts" };

export default function FunFactsPage() {
  return <LayerPage layer={layers[2]} />;
}
