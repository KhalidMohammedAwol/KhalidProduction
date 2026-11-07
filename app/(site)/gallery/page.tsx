import { JournalGrid } from "../../../components/sections/journal/JournalGrid";
import { visiblePosts } from "../../../lib/content";
import { createMetadata } from "../../../lib/metadata";

export const metadata = createMetadata(
  {
    title: "Gallery — Cole Navarro",
    description: "Selected galleries and photographic series.",
  },
  "/gallery",
);

export default function GalleryPage() {
  return (
    <>
      <h1 className="sr-only">Gallery</h1>
      <JournalGrid posts={visiblePosts} />
    </>
  );
}
