import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { DemoCatalogue } from "@/components/DemoCatalogue";

export const metadata: Metadata = {
  title: "Demo Catalogue",
  description: "Explore 30 illustrative construction materials examples. These are not live supplier listings.",
};

export default function DemoCataloguePage() {
  return (
    <AppShell>
      <nav className="demo-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Demo catalogue</span>
      </nav>
      <DemoCatalogue />
    </AppShell>
  );
}
