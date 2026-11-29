import type { Metadata } from "next";
import EacfPage from "./EacfPage";

export const metadata: Metadata = {
  title: "EACF · Flowchart Fault Detection | Case Study",
  description:
    "Expert-Anchored Consensus Fusion: an ensemble learning framework that detects and localizes six faults in algorithm flowcharts, including handwritten diagrams.",
};

export default function Page() {
  return <EacfPage />;
}