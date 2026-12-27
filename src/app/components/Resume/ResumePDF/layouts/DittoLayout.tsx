import { Text, View } from "@react-pdf/renderer";
import { spacing } from "components/Resume/ResumePDF/styles";
import type { ShowForm } from "lib/redux/settingsSlice";
import {
  BODY_TEXT,
  Bullets,
  ContactInline,
  DEFAULT_TEXT,
  getBaseFontSize,
  getContactItems,
  getDegreeLine,
  getReadableAccent,
  getReadableTextColor,
  getVisibleForms,
  MUTED_TEXT,
  TemplateDocument,
  type TemplateLayoutProps,
} from "./shared";

const SIDEBAR_FORMS: ShowForm[] = ["skills", "educations", "custom"];

/**
 * Ditto places the name in a full-width colour band at the top, with a light
 * two-column body underneath: a narrow left rail for supporting sections and
 * the main column for summary, experience and projects.
 */
export const DittoLayout = ({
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
  const onBand = getReadableTextColor(themeColor);
  const sidebarForms = visibleForms.filter((form) => SIDEBAR_FORMS.includes(form));
  const mainForms = visibleForms.filter((form) => !SIDEBAR_FORMS.includes(form));

  const SectionHeading = ({
    children,
    first = false,
  }: {
    children: React.ReactNode;
    first?: boolean;
  }) => (
    <Text
      minPresenceAhead={40}
      style={{
        fontSize: `${base + 1.5}pt`,
        fontWeight: 700,
        color: accent,
        marginTop: first ? 0 : spacing["4"],
        marginBottom: spacing["1.5"],
      }}
    >
      {children}
    </Text>
  );

  const renderSidebarForm = (form: ShowForm, first: boolean) => {
    switch (form) {
      case "skills":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <SectionHeading first={first}>{formToHeading.skills}</SectionHeading>
            <View style={{ display: "flex", flexDirection: "column", gap: spacing["1.5"] }}>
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
                <Text
                  style={{
                    fontWeight: 700,
                    color: DEFAULT_TEXT,
                    fontSize: `${base - 0.5}pt`,
                  }}
                >
                  {school}
                </Text>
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
                {date ? (
                  <Text
                    style={{
                      color: MUTED_TEXT,
                      fontSize: `${base - 1}pt`,
                      marginTop: spacing["0.5"],
                    }}
                  >
                    {date}
                  </Text>
                ) : null}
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
            <View style={{ display: "flex", flexDirection: "column", gap: spacing["1.5"] }}>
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
      {/* Colour band */}
      <View
        style={{
          display: "flex",
          flexDirection: "column",
          backgroundColor: themeColor,
          marginTop: -24,
          marginLeft: -27,
          marginRight: -27,
          paddingTop: spacing["10"],
          paddingBottom: spacing["7"],
          paddingLeft: 27,
          paddingRight: 27,
        }}
      >
        <Text
          style={{
            fontSize: `${base + 11}pt`,
            fontWeight: 700,
            color: onBand,
            letterSpacing: "-0.2pt",
            lineHeight: 1.15,
          }}
        >
          {profile.name}
        </Text>
      </View>

      {/* Contact strip */}
      {contacts.length > 0 && (
        <View
          style={{
            display: "flex",
            flexDirection: "column",
            marginLeft: -27,
            marginRight: -27,
            paddingTop: spacing["3"],
            paddingBottom: spacing["3"],
            paddingLeft: 27,
            paddingRight: 27,
            borderBottomWidth: 0.75,
            borderBottomColor: "#e5e5e5",
            borderBottomStyle: "solid",
          }}
        >
          <ContactInline
            items={contacts}
            color={MUTED_TEXT}
            fontSize={base - 1}
            align="left"
            separator="•"
            isPDF={isPDF}
          />
        </View>
      )}

      {/* Body */}
      <View
        style={{
          display: "flex",
          flexDirection: "row",
          paddingTop: spacing["6"],
          paddingBottom: 0,
        }}
      >
        {sidebarForms.length > 0 && (
          <View
            style={{
              display: "flex",
              flexDirection: "column",
              width: "31%",
              paddingRight: spacing["6"],
            }}
          >
            {sidebarForms.map((form, idx) => renderSidebarForm(form, idx === 0))}
          </View>
        )}
        <View
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
          }}
        >
          {profile.summary ? (
            <View style={{ display: "flex", flexDirection: "column", marginBottom: spacing["4"] }}>
              <SectionHeading first={true}>Summary</SectionHeading>
              <Text style={{ lineHeight: 1.45, color: BODY_TEXT }}>{profile.summary}</Text>
            </View>
          ) : null}
          {mainForms.map((form, idx) => renderMainForm(form, idx === 0))}
        </View>
      </View>
    </TemplateDocument>
  );
};
