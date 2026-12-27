import { Document, Page, Text, View } from "@react-pdf/renderer";
import type { Style } from "@react-pdf/types";
import { SuppressResumePDFErrorMessage } from "components/Resume/ResumePDF/common/SuppressResumePDFErrorMessage";
import { ResumePDFLink } from "components/Resume/ResumePDF/common";
import { spacing } from "components/Resume/ResumePDF/styles";
import { DEFAULT_FONT_COLOR } from "lib/redux/settingsSlice";
import type { Settings, ShowForm } from "lib/redux/settingsSlice";
import type { Resume, ResumeProfile } from "lib/redux/types";

export const DEFAULT_TEXT = DEFAULT_FONT_COLOR;
export const MUTED_TEXT = "#555555";
export const BODY_TEXT = "#333333";
export const FAINT_LINE = "#d8d8d8";

export interface TemplateLayoutProps {
  resume: Resume;
  settings: Settings;
  isPDF: boolean;
  themeColor: string;
}

export interface ContactItem {
  key: string;
  label: string;
  href?: string;
}

export const getContactItems = (profile: ResumeProfile): ContactItem[] => {
  const items: ContactItem[] = [];
  if (profile.location) {
    items.push({ key: "location", label: profile.location });
  }
  if (profile.email) {
    items.push({
      key: "email",
      label: profile.email,
      href: `mailto:${profile.email}`,
    });
  }
  if (profile.phone) {
    items.push({
      key: "phone",
      label: profile.phone,
      href: `tel:${profile.phone.replace(/[^\d+]/g, "")}`,
    });
  }
  if (profile.url) {
    items.push({
      key: "url",
      label: profile.url,
      href: profile.url.startsWith("http") ? profile.url : `https://${profile.url}`,
    });
  }
  return items;
};

export const getPageSize = (documentSize: string) =>
  documentSize === "A4" ? "A4" : "LETTER";

export const getBaseFontSize = (settings: Settings) =>
  parseFloat(settings.fontSize) || 11;

export const getVisibleForms = (settings: Settings): ShowForm[] =>
  settings.formsOrder.filter((form) => settings.formToShow[form]);

export const getDegreeLine = ({
  degree,
  gpa,
}: {
  degree: string;
  gpa: string;
}) =>
  gpa ? `${degree} - ${Number(gpa) ? `${gpa} GPA` : gpa}` : degree;

export const getReadableTextColor = (hex: string) => {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return "#FFFFFF";
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const linear = [r, g, b].map((value) =>
    value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4)
  );
  const luminance =
    0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  return luminance > 0.45 ? "#111111" : "#FFFFFF";
};

/**
 * Returns a colour dark enough to read on white paper. Light custom accents are
 * scaled towards black so headings and rules never disappear into the page.
 */
export const getReadableAccent = (hex: string) => {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return hex;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  const linear = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  const luminance =
    0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  if (luminance <= 0.45) return hex;
  const scale = 0.42;
  const toHex = (v: number) =>
    Math.round(v * scale)
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

/**
 * Long emails and URLs have no spaces to wrap on. Insert zero-width break
 * opportunities after punctuation once the label is long enough to overflow.
 */
export const allowBreaks = (label: string) => {
  if (label.length <= 26) return label;
  return label.replace(/([@./\\_-])/g, "$1\u200B");
};

/**
 * Splits long contact labels into lines at punctuation so they wrap inside
 * narrow columns such as the Gengar sidebar.
 */
export const wrapLongLabel = (label: string, maxLine = 26) => {
  if (label.length <= 26) return label;
  const parts = label.match(/[^@./_-]*[@./_-]?/g)?.filter(Boolean) ?? [label];
  const lines: string[] = [];
  let current = "";
  for (const part of parts) {
    if (current && current.length + part.length > maxLine) {
      lines.push(current);
      current = "";
    }
    current += part;
    while (current.length > maxLine + 8) {
      lines.push(current.slice(0, maxLine + 8));
      current = current.slice(maxLine + 8);
    }
  }
  if (current) lines.push(current);
  return lines.join("\n");
};

export const TemplateDocument = ({
  resume,
  settings,
  pageStyle,
  children,
}: {
  resume: Resume;
  settings: Settings;
  pageStyle?: Style;
  children: React.ReactNode;
}) => {
  const { name } = resume.profile;
  return (
    <>
      <Document title={`${name} Resume`} author={name} producer="NoiceResume">
        <Page
          size={getPageSize(settings.documentSize)}
          style={{
            display: "flex",
            flexDirection: "column",
            color: DEFAULT_TEXT,
            fontFamily: settings.fontFamily,
            fontSize: `${getBaseFontSize(settings)}pt`,
            ...pageStyle,
          }}
        >
          {children}
        </Page>
      </Document>
      <SuppressResumePDFErrorMessage />
    </>
  );
};

export const ContactInline = ({
  items,
  color = MUTED_TEXT,
  separator = "•",
  align = "left",
  fontSize,
  isPDF = false,
  style = {},
}: {
  items: ContactItem[];
  color?: string;
  separator?: string;
  align?: "left" | "center" | "right";
  fontSize?: number;
  isPDF?: boolean;
  style?: Style;
}) => {
  if (items.length === 0) return null;
  const justifyContent =
    align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start";

  return (
    <View
      style={{ display: "flex", flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent,
        gap: spacing["1.5"],
        ...style,
      }}
    >
      {items.map((item, idx) => (
        <View
          key={item.key}
          style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: spacing["1.5"] }}
        >
          {item.href ? (
            <ResumePDFLink src={item.href} isPDF={isPDF}>
              <Text
                style={{
                  color,
                  fontSize: fontSize ? `${fontSize}pt` : undefined,
                }}
              >
                {allowBreaks(item.label)}
              </Text>
            </ResumePDFLink>
          ) : (
            <Text
              style={{
                color,
                fontSize: fontSize ? `${fontSize}pt` : undefined,
              }}
            >
              {allowBreaks(item.label)}
            </Text>
          )}
          {idx < items.length - 1 && (
            <Text
              style={{
                color,
                fontSize: fontSize ? `${fontSize}pt` : undefined,
              }}
            >
              {separator}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
};

export const ContactColumn = ({
  items,
  color = MUTED_TEXT,
  align = "flex-end",
  fontSize,
  isPDF = false,
}: {
  items: ContactItem[];
  color?: string;
  align?: "flex-start" | "flex-end";
  fontSize?: number;
  isPDF?: boolean;
}) => {
  if (items.length === 0) return null;
  return (
    <View
      style={{ display: "flex", flexDirection: "column",
        alignItems: align,
        gap: spacing["0.5"],
        width: "100%",
      }}
    >
      {items.map((item) =>
        item.href ? (
          <ResumePDFLink key={item.key} src={item.href} isPDF={isPDF}>
            <Text
              style={{
                color,
                fontSize: fontSize ? `${fontSize}pt` : undefined,
                textAlign: align === "flex-end" ? "right" : "left",
                width: "100%",
              }}
            >
              {wrapLongLabel(item.label)}
            </Text>
          </ResumePDFLink>
        ) : (
          <Text
            key={item.key}
            style={{
              color,
              fontSize: fontSize ? `${fontSize}pt` : undefined,
              textAlign: align === "flex-end" ? "right" : "left",
              width: "100%",
            }}
          >
            {wrapLongLabel(item.label)}
          </Text>
        )
      )}
    </View>
  );
};

export const Bullets = ({
  items,
  color = BODY_TEXT,
  bulletColor,
  showBulletPoints = true,
  fontSize,
}: {
  items: string[];
  color?: string;
  bulletColor?: string;
  showBulletPoints?: boolean;
  fontSize?: number;
}) => {
  const list = items.filter((item) => item && item.trim().length > 0);
  if (list.length === 0) return null;
  return (
    <View style={{ display: "flex", flexDirection: "column", gap: spacing["1"] }}>
      {list.map((item, idx) => (
        <View key={idx} wrap={false} style={{ display: "flex", flexDirection: "row" }}>
          {showBulletPoints && (
            <Text
              style={{
                width: spacing["3.5"],
                lineHeight: 1.35,
                color: bulletColor ?? color,
                fontSize: fontSize ? `${fontSize}pt` : undefined,
              }}
            >
              •
            </Text>
          )}
          <Text
            style={{
              flexGrow: 1,
              flexBasis: 0,
              lineHeight: 1.35,
              color,
              fontSize: fontSize ? `${fontSize}pt` : undefined,
            }}
          >
            {item}
          </Text>
        </View>
      ))}
    </View>
  );
};

export const SkillColumns = ({
  items,
  columns = 3,
  color = BODY_TEXT,
  fontSize,
}: {
  items: string[];
  columns?: number;
  color?: string;
  fontSize?: number;
}) => {
  const list = items.filter((item) => item && item.trim().length > 0);
  if (list.length === 0) return null;
  if (list.length === 1 || columns <= 1) {
    return (
      <Text
        style={{
          lineHeight: 1.4,
          color,
          fontSize: fontSize ? `${fontSize}pt` : undefined,
        }}
      >
        {list[0]}
      </Text>
    );
  }
  const columnCount = Math.min(columns, list.length);
  const buckets: string[][] = Array.from({ length: columnCount }, () => []);
  list.forEach((item, idx) => {
    buckets[idx % columnCount].push(item);
  });
  return (
    <View style={{ display: "flex", flexDirection: "row", gap: spacing["6"] }}>
      {buckets.map((bucket, idx) => (
        <View
          key={idx}
          style={{ display: "flex", flex: 1, flexDirection: "column", gap: spacing["1"] }}
        >
          {bucket.map((item, itemIdx) => (
            <Text
              key={itemIdx}
              style={{
                lineHeight: 1.35,
                color,
                fontSize: fontSize ? `${fontSize}pt` : undefined,
              }}
            >
              {item}
            </Text>
          ))}
        </View>
      ))}
    </View>
  );
};
