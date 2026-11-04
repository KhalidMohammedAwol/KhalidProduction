import uiJson from "../content/ui.json";

export interface UiContent {
  navigation: {
    brandAria: string;
    primaryAria: string;
    mobileAria: string;
    menuLabel: string;
    closeLabel: string;
  };
  footer: { linksAria: string };
  notFound: {
    kicker: string;
    title: string;
    body: string;
    homeLabel: string;
  };
  projectStory: { label: string };
  articleHero: { journalLabel: string };
  relatedPosts: { label: string };
  postCard: { readLabel: string };
  aboutNumbers: { settingLabel: string };
  commissionAccordion: { deliverablesLabel: string };
  homeServices: {
    labels: { date: string; service: string; details: string; open: string };
  };
  gallery: {
    openAria: string;
    viewerAria: string;
    closeViewerAria: string;
    closeAria: string;
    previousAria: string;
    nextAria: string;
  };
  workIndex: { srTitle: string; selectedLabel: string };
  contactForm: {
    heading: string;
    nameLabel: string;
    emailLabel: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitLabel: string;
    sendingLabel: string;
    success: string;
    stored: string;
    error: string;
  };
}

export const ui = uiJson as UiContent;

export function formatUiText(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
