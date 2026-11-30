import ExperienceShell from "../../components/shared/ExperienceShell";
import { notFound } from "next/navigation";

export default function PartBPreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <ExperienceShell initialScene="part-b" />;
}
