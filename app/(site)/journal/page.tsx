import { JournalGrid } from "../../../components/sections/journal/JournalGrid";
import { posts } from "../../../lib/content";
import { createMetadata } from "../../../lib/metadata";

export const metadata = createMetadata(
  {
    title: "Journal — Cole Navarro",
    description: "Field notes, shoots and observations from Cole Navarro.",
  },
  "/journal",
);

export default function JournalPage() {
  return (
    <>
      <h1 className="sr-only">Journal</h1>
      <JournalGrid posts={posts} />
    </>
  );
}
