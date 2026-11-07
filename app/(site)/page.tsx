import { AllProjectsBand } from "../../components/sections/home/AllProjectsBand";
import { ClosingCta } from "../../components/sections/home/ClosingCta";
import { HomeHero } from "../../components/sections/home/HomeHero";
import { HomeIntro } from "../../components/sections/home/HomeIntro";
import { HomeServices } from "../../components/sections/home/HomeServices";
import { Marquee } from "../../components/sections/home/Marquee";
import { SelectedWork } from "../../components/sections/home/SelectedWork";
import { getSelectedProjects, home, visibleWorkProjects } from "../../lib/content";
import { createMetadata } from "../../lib/metadata";

export const metadata = createMetadata(home.seo, "/");

export default function HomePage() {
  return (
    <>
      <HomeHero content={home.hero} />
      <HomeIntro content={home.intro} />
      <SelectedWork title={home.selected.title} projects={getSelectedProjects()} />
      <AllProjectsBand {...home.allProjects} projects={visibleWorkProjects} />
      <Marquee text={home.marquee} />
      <HomeServices content={home.services} />
      <ClosingCta content={home.closing} />
    </>
  );
}
