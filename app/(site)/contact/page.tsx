import { ContactSection } from "../../../components/sections/contact/ContactSection";
import { contact } from "../../../lib/content";
import { createMetadata } from "../../../lib/metadata";

export const metadata = createMetadata(contact.seo, "/contact");

export default function ContactPage() {
  return <ContactSection content={contact} />;
}
