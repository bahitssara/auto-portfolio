/** What each editor page shows. Field names are paths into the portfolio, as described in src/lib/form-data.ts. */
export type FieldKind = "text" | "textarea" | "lines" | "csv" | "toggle";

export type EditorField = {
  name: string;
  label: string;
  kind?: FieldKind;
  type?: "text" | "email" | "url" | "tel";
  hint?: string;
  placeholder?: string;
  required?: boolean;
  /** Takes the full row width instead of half. */
  wide?: boolean;
};

export type EditorBlock =
  | { kind: "fields"; fields: EditorField[] }
  | { kind: "rows"; path: string; itemLabel: string; addLabel: string; fields: EditorField[] };

export const sectionKeys = ["basics", "work", "education", "skills", "projects", "settings"] as const;
export type SectionKey = (typeof sectionKeys)[number];

export function isSectionKey(value: string): value is SectionKey {
  return (sectionKeys as readonly string[]).includes(value);
}

export type SectionConfig = { key: SectionKey; title: string; description: string; blocks: EditorBlock[] };

const dateHint = "YYYY, YYYY-MM or YYYY-MM-DD";

export const sectionConfigs: Record<SectionKey, SectionConfig> = {
  basics: {
    key: "basics",
    title: "About you",
    description: "Your name, headline and contact details. These appear in the hero and the contact section.",
    blocks: [
      {
        kind: "fields",
        fields: [
          { name: "basics.name", label: "Name", required: true },
          { name: "basics.label", label: "Headline", placeholder: "Software Engineer" },
          { name: "basics.email", label: "Email", type: "email" },
          { name: "basics.phone", label: "Phone", type: "tel" },
          { name: "basics.url", label: "Website", type: "url", placeholder: "https://" },
          { name: "basics.image", label: "Photo", hint: "A URL. Uploads come later." },
          { name: "basics.summary", label: "Summary", kind: "textarea", wide: true },
          { name: "basics.location.city", label: "City" },
          { name: "basics.location.region", label: "Region or state" },
          { name: "basics.location.countryCode", label: "Country code", placeholder: "US" },
        ],
      },
      {
        kind: "rows",
        path: "basics.profiles",
        itemLabel: "Profile",
        addLabel: "Add a profile",
        fields: [
          { name: "network", label: "Network", placeholder: "GitHub", required: true },
          { name: "username", label: "Username" },
          { name: "url", label: "URL", type: "url", placeholder: "https://", required: true, wide: true },
        ],
      },
    ],
  },
  work: {
    key: "work",
    title: "Experience",
    description: "Your jobs, newest first.",
    blocks: [
      {
        kind: "rows",
        path: "work",
        itemLabel: "Job",
        addLabel: "Add a job",
        fields: [
          { name: "position", label: "Title", required: true },
          { name: "name", label: "Company", required: true },
          { name: "startDate", label: "Start", placeholder: "2022-01", hint: dateHint, required: true },
          { name: "endDate", label: "End", placeholder: "Leave empty if current", hint: dateHint },
          { name: "location", label: "Location" },
          { name: "url", label: "Company website", type: "url", placeholder: "https://" },
          { name: "summary", label: "Summary", kind: "textarea", wide: true },
          { name: "highlights", label: "Highlights", kind: "lines", hint: "One per line", wide: true },
        ],
      },
    ],
  },
  education: {
    key: "education",
    title: "Education",
    description: "Schools, degrees and courses.",
    blocks: [
      {
        kind: "rows",
        path: "education",
        itemLabel: "School",
        addLabel: "Add a school",
        fields: [
          { name: "institution", label: "Institution", required: true, wide: true },
          { name: "studyType", label: "Degree", placeholder: "BSc" },
          { name: "area", label: "Field of study" },
          { name: "startDate", label: "Start", hint: dateHint },
          { name: "endDate", label: "End", hint: dateHint },
          { name: "score", label: "Grade or honors" },
        ],
      },
    ],
  },
  skills: {
    key: "skills",
    title: "Skills",
    description: "Group your skills. Each group has a name and a list of keywords.",
    blocks: [
      {
        kind: "rows",
        path: "skills",
        itemLabel: "Group",
        addLabel: "Add a group",
        fields: [
          { name: "name", label: "Group name", placeholder: "Frontend", required: true, wide: true },
          { name: "keywords", label: "Keywords", kind: "csv", hint: "Separate with commas", wide: true },
        ],
      },
    ],
  },
  projects: {
    key: "projects",
    title: "Projects",
    description: "Featured projects appear first. The slug is the page address, like /projects/my-app.",
    blocks: [
      {
        kind: "rows",
        path: "projects",
        itemLabel: "Project",
        addLabel: "Add a project",
        fields: [
          { name: "name", label: "Name", required: true },
          { name: "slug", label: "Slug", placeholder: "my-app", hint: "Lowercase letters, numbers and dashes", required: true },
          { name: "description", label: "Short description", kind: "textarea", wide: true },
          { name: "url", label: "Live URL", type: "url", placeholder: "https://" },
          { name: "repo", label: "Source URL", type: "url", placeholder: "https://" },
          { name: "startDate", label: "Start", hint: dateHint },
          { name: "endDate", label: "End", hint: dateHint },
          { name: "tags", label: "Tags", kind: "csv", hint: "Separate with commas", wide: true },
          { name: "highlights", label: "Highlights", kind: "lines", hint: "One per line", wide: true },
          { name: "body", label: "Case study", kind: "textarea", hint: "Separate paragraphs with a blank line", wide: true },
          { name: "images", label: "Images", kind: "lines", hint: "One URL per line. Uploads come later.", wide: true },
          { name: "featured", label: "Featured", kind: "toggle", wide: true },
        ],
      },
    ],
  },
  settings: {
    key: "settings",
    title: "Site settings",
    description: "The browser tab title, and the order and visibility of sections.",
    blocks: [],
  },
};

/** The preview link remembers which section you came from, so its back arrow can return there. */
export function previewHref(pathname: string) {
  const section = pathname.match(/^\/admin\/edit\/([^/]+)/)?.[1];
  return section && isSectionKey(section) ? `/admin/preview?from=${section}` : "/admin/preview";
}
