import { Text, View } from "@react-pdf/renderer";
import { spacing } from "components/Resume/ResumePDF/styles";
import type { ShowForm } from "lib/redux/settingsSlice";
import {
  BODY_TEXT,
  Bullets,
  ContactInline,
  DEFAULT_TEXT,
  FAINT_LINE,
  getBaseFontSize,
  getContactItems,
  getDegreeLine,
  getReadableAccent,
  getVisibleForms,
  MUTED_TEXT,
  TemplateDocument,
  type TemplateLayoutProps,
} from "./shared";

const SIDEBAR_FORMS: ShowForm[] = ["skills", "educations", "custom"];

const mixWithWhite = (hex: string, ratio: number) => {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return "#f3f4f6";
  const channels = [0, 2, 4].map((start) =>
    parseInt(full.slice(start, start + 2), 16)
  );
  const mixed = channels.map((value) =>
    Math.round(value * ratio + 255 * (1 - ratio))
      .toString(16)
      .padStart(2, "0")
  );
  return `#${mixed.join("")}`;
};

/**
 * Leafish opens with a soft tinted band holding the name, summary and a
 * contact strip, then splits the page into a wide main column with the
 * supporting sections in a right-hand rail.
 */
export const LeafishLayout = ({
  resume,
  settings,
  isPDF,
  themeColor,
}: TemplateLayoutProps) => {
  const { profile, workExperiences, educations, projects, skills, custom } = resume;
  const { formToHeading, showBulletPoints } = settings;
  const base = getBaseFontSize(settings);
  const contacts = getContactItems(profile);
  const visibleForms = getVisibleForms(settings);
  const accent = getReadableAccent(themeColor);
  const band = mixWithWhite(accent, 0.08);
  const contactBand = mixWithWhite(accent, 0.16);
  const sidebarForms = visibleForms.filter((form) => SIDEBAR_FORMS.includes(form));
  const mainForms = visibleForms.filter((form) => !SIDEBAR_FORMS.includes(form));

  const SectionHeading = ({
    children,
    first = false,
  }: {
    children: React.ReactNode;
    first?: boolean;
  }) => (
    <View
      minPresenceAhead={40}
      style={{
        display: "flex",
        flexDirection: "column",
        borderBottomWidth: 0.75,
        borderBottomColor: FAINT_LINE,
        borderBottomStyle: "solid",
        paddingBottom: spacing["1"],
        marginTop: first ? 0 : spacing["4"],
        marginBottom: spacing["2"],
      }}
    >
      <Text style={{ fontSize: `${base + 1.5}pt`, fontWeight: 700, color: accent }}>
        {children}
      </Text>
    </View>
  );

  const renderSidebarForm = (form: ShowForm, first: boolean) => {
    switch (form) {
      case "skills":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <SectionHeading first={first}>{formToHeading.skills}</SectionHeading>
            <View style={{ display: "flex", flexDirection: "column", gap: spacing["1"] }}>
              {skills.descriptions
                .filter((item) => item && item.trim().length > 0)
                .map((item, idx) => (
                  <Text
                    key={idx}
                    style={{
                      color: BODY_TEXT,
                      lineHeight: 1.35,
                      fontSize: `${base - 0.5}pt`,
                    }}
                  >
                    {item}
                  </Text>
                ))}
            </View>
          </View>
        );
      case "educations":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <SectionHeading first={first}>{formToHeading.educations}</SectionHeading>
            {educations.map(({ school, degree, gpa, date, descriptions = [] }, idx) => (
              <View
                key={idx}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  marginTop: idx === 0 ? 0 : spacing["3"],
                }}
              >
                <View
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  <Text
                    style={{
                      fontWeight: 700,
                      color: DEFAULT_TEXT,
                      fontSize: `${base - 0.5}pt`,
                      flexGrow: 1,
                      flexBasis: 0,
                      paddingRight: spacing["1.5"],
                    }}
                  >
                    {school}
                  </Text>
                  {date ? (
                    <Text style={{ color: MUTED_TEXT, fontSize: `${base - 1}pt` }}>{date}</Text>
                  ) : null}
                </View>
                <Text
                  style={{
                    color: BODY_TEXT,
                    fontSize: `${base - 1}pt`,
                    marginTop: spacing["0.5"],
                    lineHeight: 1.35,
                  }}
                >
                  {getDegreeLine({ degree, gpa })}
                </Text>
                {descriptions.length > 0 && (
                  <View
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      marginTop: spacing["1"],
                    }}
                  >
                    <Bullets
                      items={descriptions}
                      color={BODY_TEXT}
                      showBulletPoints={showBulletPoints.educations}
                      fontSize={base - 1}
                    />
                  </View>
                )}
              </View>
            ))}
          </View>
        );
      case "custom":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <SectionHeading first={first}>{formToHeading.custom}</SectionHeading>
            <View style={{ display: "flex", flexDirection: "column", gap: spacing["1"] }}>
              {custom.descriptions
                .filter((item) => item && item.trim().length > 0)
                .map((item, idx) => (
                  <Text
                    key={idx}
                    style={{
                      color: BODY_TEXT,
                      lineHeight: 1.35,
                      fontSize: `${base - 0.5}pt`,
                    }}
                  >
                    {showBulletPoints.custom ? `• ${item}` : item}
                  </Text>
                ))}
            </View>
          </View>
        );
      default:
        return null;
    }
  };

  const renderMainForm = (form: ShowForm, first: boolean) => {
    switch (form) {
      case "workExperiences":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <SectionHeading first={first}>{formToHeading.workExperiences}</SectionHeading>
            {workExperiences.map(({ company, jobTitle, date, descriptions }, idx) => (
              <View
                key={idx}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  marginTop: idx === 0 ? 0 : spacing["3.5"],
                }}
              >
                <View
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  <Text
                    minPresenceAhead={45}
                    style={{
                      fontWeight: 700,
                      fontSize: `${base + 0.5}pt`,
                      color: DEFAULT_TEXT,
                      flexGrow: 1,
                      flexBasis: 0,
                      paddingRight: spacing["2"],
                    }}
                  >
                    {company}
                  </Text>
                  <Text style={{ color: MUTED_TEXT, fontSize: `${base - 1}pt` }}>{date}</Text>
                </View>
                <Text style={{ color: BODY_TEXT, marginTop: spacing["0.5"] }}>{jobTitle}</Text>
                <View style={{ display: "flex", flexDirection: "column", marginTop: spacing["1.5"] }}>
                  <Bullets items={descriptions} color={BODY_TEXT} />
                </View>
              </View>
            ))}
          </View>
        );
      case "projects":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <SectionHeading first={first}>{formToHeading.projects}</SectionHeading>
            {projects.map(({ project, date, descriptions }, idx) => (
              <View
                key={idx}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  marginTop: idx === 0 ? 0 : spacing["3"],
                }}
              >
                <View
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  <Text
                    minPresenceAhead={45}
                    style={{
                      fontWeight: 700,
                      flexGrow: 1,
                      flexBasis: 0,
                      paddingRight: spacing["2"],
                    }}
                  >
                    {project}
                  </Text>
                  <Text style={{ color: MUTED_TEXT, fontSize: `${base - 1}pt` }}>{date}</Text>
                </View>
                <View style={{ display: "flex", flexDirection: "column", marginTop: spacing["1"] }}>
                  <Bullets
                    items={descriptions}
                    color={BODY_TEXT}
                    showBulletPoints={showBulletPoints.projects}
                  />
                </View>
              </View>
            ))}
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <TemplateDocument
      resume={resume}
      settings={settings}
      pageStyle={{
        flexDirection: "column",
        paddingTop: 24,
        paddingBottom: 24,
        paddingLeft: 27,
        paddingRight: 27,
      }}
    >
      {/* Tinted intro band */}
      <View
        style={{
          display: "flex",
          flexDirection: "column",
          backgroundColor: band,
          marginTop: -24,
          marginLeft: -27,
          marginRight: -27,
          paddingTop: spacing["8"],
          paddingBottom: spacing["5"],
          paddingLeft: 27,
          paddingRight: 27,
        }}
      >
        <Text
          style={{
            fontSize: `${base + 9}pt`,
            fontWeight: 700,
            color: DEFAULT_TEXT,
            letterSpacing: "-0.2pt",
            lineHeight: 1.15,
          }}
        >
          {profile.name}
        </Text>
        {profile.summary ? (
          <View style={{ display: "flex", flexDirection: "column", marginTop: spacing["3"] }}>
            <Text
              style={{
                fontSize: `${base + 0.5}pt`,
                fontWeight: 700,
                color: accent,
                marginBottom: spacing["1"],
              }}
            >
              Summary
            </Text>
            <Text style={{ lineHeight: 1.45, color: BODY_TEXT }}>{profile.summary}</Text>
          </View>
        ) : null}
      </View>

      {/* Contact strip */}
      {contacts.length > 0 && (
        <View
          style={{
            display: "flex",
            flexDirection: "column",
            backgroundColor: contactBand,
            marginLeft: -27,
            marginRight: -27,
            paddingTop: spacing["2.5"],
            paddingBottom: spacing["2.5"],
            paddingLeft: 27,
            paddingRight: 27,
          }}
        >
          <ContactInline
            items={contacts}
            color={BODY_TEXT}
            fontSize={base - 1}
            align="left"
            separator="•"
            isPDF={isPDF}
          />
        </View>
      )}

      {/* Body */}
      {(mainForms.length > 0 || sidebarForms.length > 0) && (
        <View
          style={{
            display: "flex",
            flexDirection: "row",
            paddingTop: spacing["6"],
            paddingBottom: 0,
          }}
        >
          {mainForms.length > 0 && (
            <View
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                paddingRight: sidebarForms.length > 0 ? spacing["6"] : 0,
              }}
            >
              {mainForms.map((form, idx) => renderMainForm(form, idx === 0))}
            </View>
          )}
          {sidebarForms.length > 0 && (
            <View
              style={{
                display: "flex",
                flexDirection: "column",
                width: "32%",
              }}
            >
              {sidebarForms.map((form, idx) => renderSidebarForm(form, idx === 0))}
            </View>
          )}
        </View>
      )}
    </TemplateDocument>
  );
};
