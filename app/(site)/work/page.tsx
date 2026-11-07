import { WorkIndex } from "../../../components/sections/work/WorkIndex";
import { createMetadata } from "../../../lib/metadata";
import { visibleWorkProjects } from "../../../lib/content";

export const metadata = createMetadata(
  {
    title: "Work — Cole Navarro",
    description: "Selected photography and film work by Cole Navarro.",
  },
  "/work",
);

export default function WorkPage() {
  return <WorkIndex projects={visibleWorkProjects} />;
}
