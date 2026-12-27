export type TemplateId =
  | "executive-simple"
  | "sb2nov-modern"
  | "stackoverflow"
  | "onyx"
  | "rhyhorn"
  | "azurill"
  | "gengar"
  | "ink"
  | "harvard"
  | "porygon"
  | "lapras"
  | "ditto"
  | "leafish";

export interface TemplateMeta {
  id: TemplateId;
  name: string;
  desc: string;
  preview: string;
  alt: string;
  /** Source project this layout takes inspiration from (see CREDITS.md). */
  credit?: string;
  /** Font family applied automatically when the template is selected. */
  suggestedFont?: string;
}

export const TEMPLATE_META: TemplateMeta[] = [
  {
    id: "executive-simple",
    name: "Classic",
    desc: "Centered header, navy rules, one column from top to bottom.",
    preview: "/sample-resumes/tpl-classic.png",
    alt: "Classic resume template with a centered name, contact row and navy section rules",
    credit: "OpenResume / sb2nov",
  },
  {
    id: "sb2nov-modern",
    name: "Modern",
    desc: "Name and contact split across the top, teal rules under each heading.",
    preview: "/sample-resumes/tpl-modern.png",
    alt: "Modern resume template with a left name, right-aligned contact details and teal rules",
    credit: "sb2nov",
  },
  {
    id: "stackoverflow",
    name: "Stack Overflow",
    desc: "Two columns: a narrow sidebar for contact and skills, main history on the right.",
    preview: "/sample-resumes/tpl-stackoverflow.png",
    alt: "Two-column resume template with a grey sidebar and orange section markers",
    credit: "OpenResume",
  },
  {
    id: "onyx",
    name: "Onyx",
    desc: "Single column with a bold name, one colour rule under the header and skills in columns.",
    preview: "/templates/previews/onyx.png",
    alt: "Onyx resume template with a large name, thin coloured rule and multi-column skills",
    credit: "Reactive Resume",
  },
  {
    id: "rhyhorn",
    name: "Rhyhorn",
    desc: "Name on the left, contact on the right, ruled headings and skills in columns.",
    preview: "/templates/previews/rhyhorn.png",
    alt: "Rhyhorn resume template with name left, contact details right and ruled section headings",
    credit: "Reactive Resume",
  },
  {
    id: "azurill",
    name: "Azurill",
    desc: "Two columns: section labels and skills on the left, an experience timeline on the right.",
    preview: "/templates/previews/azurill.png",
    alt: "Azurill resume template with a left skills column and a timeline of work experience",
    credit: "Reactive Resume",
  },
  {
    id: "gengar",
    name: "Gengar",
    desc: "Full-colour sidebar for name, contact, skills and education; experience on white.",
    preview: "/templates/previews/gengar.png",
    alt: "Gengar resume template with a coloured sidebar and white main column",
    credit: "Reactive Resume",
  },
  {
    id: "ink",
    name: "Ink",
    desc: "Editorial serif type, spaced capitals for section headings, one column throughout.",
    preview: "/templates/previews/ink.png",
    alt: "Ink resume template with serif typography and spaced uppercase section headings",
    credit: "RenderCV",
    suggestedFont: "Lora",
  },
  {
    id: "harvard",
    name: "Harvard",
    desc: "Centered serif name and ruled section headings in the classic academic style.",
    preview: "/templates/previews/harvard.png",
    alt: "Harvard resume template with a centered serif name and ruled section headings",
    credit: "RenderCV",
    suggestedFont: "Lora",
  },
  {
    id: "porygon",
    name: "Porygon",
    desc: "Ruled form layout: a boxed header grid and solid title bars over each section.",
    preview: "/templates/previews/porygon.png",
    alt: "Porygon resume template with a bordered header grid and solid section title bars",
    credit: "Reactive Resume",
  },
  {
    id: "lapras",
    name: "Lapras",
    desc: "Single column of rounded cards, with section headings resting on each card border.",
    preview: "/templates/previews/lapras.png",
    alt: "Lapras resume template with a header card and bordered cards for each section",
    credit: "Reactive Resume",
  },
  {
    id: "ditto",
    name: "Ditto",
    desc: "Full-width colour band across the top, contact strip below, then a narrow left rail beside the main history.",
    preview: "/templates/previews/ditto.png",
    alt: "Ditto resume template with a coloured header band and a two-column body beneath",
    credit: "Reactive Resume",
  },
  {
    id: "leafish",
    name: "Leafish",
    desc: "Tinted intro band for name and summary, contact strip, then a right-hand rail for supporting sections.",
    preview: "/templates/previews/leafish.png",
    alt: "Leafish resume template with a tinted intro band and a right-hand sidebar",
    credit: "Reactive Resume",
  },
];

export const DEFAULT_TEMPLATE_ID: TemplateId = "executive-simple";

export const getTemplateMeta = (id: string): TemplateMeta =>
  TEMPLATE_META.find((template) => template.id === id) ?? TEMPLATE_META[0];

/** Returns the template id if it matches a known layout. */
export const resolveTemplateId = (
  value: string | null | undefined
): TemplateId | undefined =>
  TEMPLATE_META.find((template) => template.id === value)?.id;

export const getTemplateHref = (id: TemplateId) =>
  `/resume-builder?template=${id}`;

/**
 * Works out the settings changes when switching to a template: editorial
 * templates apply their serif font, and leaving one restores the default sans
 * only if the user had not picked a different font manually.
 */
export const getTemplateSelection = (
  previousTemplate: string,
  previousFontFamily: string,
  nextTemplateId: string
): { template: string; fontFamily?: string } => {
  const previous = getTemplateMeta(previousTemplate);
  const next = getTemplateMeta(nextTemplateId);
  const selection: { template: string; fontFamily?: string } = {
    template: next.id,
  };
  if (next.suggestedFont) {
    selection.fontFamily = next.suggestedFont;
  } else if (previous.suggestedFont && previousFontFamily === previous.suggestedFont) {
    selection.fontFamily = "Inter";
  }
  return selection;
};
