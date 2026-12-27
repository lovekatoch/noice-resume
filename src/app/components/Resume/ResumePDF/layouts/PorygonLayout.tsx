import { Text, View } from "@react-pdf/renderer";
import type { Style } from "@react-pdf/types";
import { spacing } from "components/Resume/ResumePDF/styles";
import type { ShowForm } from "lib/redux/settingsSlice";
import {
  BODY_TEXT,
  Bullets,
  ContactColumn,
  DEFAULT_TEXT,
  FAINT_LINE,
  getBaseFontSize,
  getContactItems,
  getDegreeLine,
  getReadableAccent,
  getReadableTextColor,
  getVisibleForms,
  MUTED_TEXT,
  SkillColumns,
  TemplateDocument,
  type TemplateLayoutProps,
} from "./shared";

/**
 * Porygon borrows its structure from the ruled Japanese rirekisho form:
 * a bordered header grid followed by solid section title bars, with thin
 * rules separating entries.
 */
export const PorygonLayout = ({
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
  const onAccent = getReadableTextColor(accent);

  const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <View
      minPresenceAhead={40}
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: accent,
        paddingTop: spacing["1"],
        paddingBottom: spacing["1"],
        paddingLeft: spacing["2"],
        paddingRight: spacing["2"],
        marginBottom: spacing["2.5"],
      }}
    >
      <Text
        style={{
          color: onAccent,
          fontSize: `${base - 0.5}pt`,
          fontWeight: 700,
          letterSpacing: "0.3pt",
        }}
      >
        {children}
      </Text>
    </View>
  );

  const entryRule = (isLast: boolean): Style => ({
    paddingBottom: isLast ? 0 : spacing["3"],
    marginBottom: isLast ? 0 : spacing["3"],
    borderBottomWidth: isLast ? 0 : 0.75,
    borderBottomColor: FAINT_LINE,
    borderBottomStyle: "solid",
  });

  const renderForm = (form: ShowForm) => {
    switch (form) {
      case "workExperiences":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <SectionTitle>{formToHeading.workExperiences}</SectionTitle>
            {workExperiences.map(({ company, jobTitle, date, descriptions }, idx) => (
              <View
                key={idx}
                style={{ display: "flex", flexDirection: "column", ...entryRule(idx === workExperiences.length - 1) }}
              >
                <View style={{ display: "flex", flexDirection: "row", justifyContent: "space-between" }}>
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
      case "educations":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <SectionTitle>{formToHeading.educations}</SectionTitle>
            {educations.map(({ school, degree, gpa, date, descriptions = [] }, idx) => (
              <View
                key={idx}
                style={{ display: "flex", flexDirection: "column", ...entryRule(idx === educations.length - 1) }}
              >
                <View style={{ display: "flex", flexDirection: "row", justifyContent: "space-between" }}>
                  <Text
                    minPresenceAhead={45}
                    style={{
                      fontWeight: 700,
                      flexGrow: 1,
                      flexBasis: 0,
                      paddingRight: spacing["2"],
                    }}
                  >
                    {school}
                  </Text>
                  <Text style={{ color: MUTED_TEXT, fontSize: `${base - 1}pt` }}>{date}</Text>
                </View>
                <Text style={{ color: BODY_TEXT, marginTop: spacing["0.5"] }}>
                  {getDegreeLine({ degree, gpa })}
                </Text>
                {descriptions.length > 0 && (
                  <View style={{ display: "flex", flexDirection: "column", marginTop: spacing["1.5"] }}>
                    <Bullets
                      items={descriptions}
                      color={BODY_TEXT}
                      showBulletPoints={showBulletPoints.educations}
                    />
                  </View>
                )}
              </View>
            ))}
          </View>
        );
      case "projects":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <SectionTitle>{formToHeading.projects}</SectionTitle>
            {projects.map(({ project, date, descriptions }, idx) => (
              <View
                key={idx}
                style={{ display: "flex", flexDirection: "column", ...entryRule(idx === projects.length - 1) }}
              >
                <View style={{ display: "flex", flexDirection: "row", justifyContent: "space-between" }}>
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
      case "skills":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <SectionTitle>{formToHeading.skills}</SectionTitle>
            <SkillColumns
              items={skills.descriptions}
              columns={3}
              color={BODY_TEXT}
              fontSize={base - 0.5}
            />
          </View>
        );
      case "custom":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <SectionTitle>{formToHeading.custom}</SectionTitle>
            <Bullets
              items={custom.descriptions}
              color={BODY_TEXT}
              showBulletPoints={showBulletPoints.custom}
            />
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
        paddingTop: spacing["14"],
        paddingBottom: spacing["12"],
        paddingLeft: spacing["14"],
        paddingRight: spacing["14"],
      }}
    >
      {/* Header grid */}
      <View
        style={{
          display: "flex",
          flexDirection: "row",
          borderWidth: 1.2,
          borderColor: accent,
          borderStyle: "solid",
          marginBottom: spacing["5"],
        }}
      >
        <View
          style={{
            display: "flex",
            flexDirection: "column",
            flex: contacts.length > 0 ? 1.25 : 1,
            justifyContent: "center",
            paddingTop: spacing["4"],
            paddingBottom: spacing["4"],
            paddingLeft: spacing["4"],
            paddingRight: spacing["4"],
            borderRightWidth: contacts.length > 0 ? 0.75 : 0,
            borderRightColor: accent,
            borderStyle: "solid",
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
        </View>
        {contacts.length > 0 && (
          <View
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              justifyContent: "center",
              paddingTop: spacing["3"],
              paddingBottom: spacing["3"],
              paddingLeft: spacing["4"],
              paddingRight: spacing["4"],
            }}
          >
            <ContactColumn
              items={contacts}
              color={BODY_TEXT}
              align="flex-start"
              fontSize={base - 1.2}
              isPDF={isPDF}
            />
          </View>
        )}
      </View>

      <View style={{ display: "flex", flexDirection: "column", gap: spacing["5"] }}>
        {profile.summary ? (
          <View style={{ display: "flex", flexDirection: "column" }}>
            <SectionTitle>Summary</SectionTitle>
            <Text style={{ lineHeight: 1.45, color: BODY_TEXT }}>{profile.summary}</Text>
          </View>
        ) : null}
        {visibleForms.map(renderForm)}
      </View>
    </TemplateDocument>
  );
};
