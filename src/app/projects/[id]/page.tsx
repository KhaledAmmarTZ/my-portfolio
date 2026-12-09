import type { ComponentType } from "react";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import { projects } from "@/data/projects";

import NatureVersePage from "../designs/NatureVersePage";
import ProjectComing from "../designs/ProjectComing";

import EACF from "../eacf/page";
import LAWBUDS from "../law/lawbuds";
import DUKAN from "../dukan/page";
import DRIVE from "../drivefusion/page";
import RAILTICKET from "../lara_railway/page";
import MAPRAIL from "../mcp_rail_crossing/page";

type PageProps = {
  params: Promise<{ id: string }>;
};

// One line per finished case study. Any id not listed here shows ProjectComing,
// so a new project in data/projects.ts never breaks the page.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const designs: Record<number, ComponentType<any>> = {
  1: NatureVersePage,
  2: EACF,
  3: LAWBUDS,
  4: DUKAN,
  5: DRIVE,
  6: RAILTICKET,
  7: MAPRAIL,
};

export function generateStaticParams() {
  return projects.map((p) => ({ id: String(p.id) }));
}

export default async function ProjectDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const projectId = Number(id);

  if (!Number.isInteger(projectId)) notFound();

  const project = projects.find((item) => item.id === projectId);
  if (!project) notFound();

  const ProjectDesign = designs[project.id] ?? ProjectComing;

  return (
    <main className="min-h-screen overflow-hidden bg-[#0B0B0F] text-white">
      <Navbar />
      <ProjectDesign project={project} />
    </main>
  );
}