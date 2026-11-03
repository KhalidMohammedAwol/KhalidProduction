import { AboutHero } from "../../../components/sections/about/AboutHero";
import { AboutMediaBand } from "../../../components/sections/about/AboutMediaBand";
import { AboutNumbers } from "../../../components/sections/about/AboutNumbers";
import { AboutQuote } from "../../../components/sections/about/AboutQuote";
import { AboutStatement } from "../../../components/sections/about/AboutStatement";
import { CommissionAccordion } from "../../../components/sections/about/CommissionAccordion";
import { about } from "../../../lib/content";
import { createMetadata } from "../../../lib/metadata";

export const metadata = createMetadata(about.seo, "/about");

export default function AboutPage() {
  return (
    <>
      <AboutHero content={about.hero} />
      <AboutStatement content={about.statement} />
      <AboutMediaBand content={about.bands[0]} kind="stills" />
      <AboutNumbers content={about.numbers} />
      <AboutMediaBand content={about.bands[1]} kind="light" />
      <CommissionAccordion content={about.commissions} />
      <AboutQuote content={about.quote} />
    </>
  );
}
