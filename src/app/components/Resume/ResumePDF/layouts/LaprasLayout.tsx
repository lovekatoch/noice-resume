import { Text, View } from "@react-pdf/renderer";
import type { Style } from "@react-pdf/types";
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
  getVisibleForms,
  MUTED_TEXT,
  SkillColumns,
  TemplateDocument,
  type TemplateLayoutProps,
} from "./shared";

/**
 * Lapras stacks every section in its own rounded, bordered card, with the
 * section heading sitting astride the top border like a fieldset legend.
 */
export const LaprasLayout = ({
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

  const cardStyle: Style = {
    display: "flex",
    flexDirection: "column",
    borderWidth: 0.75,
    borderColor: "#cfcfcf",
    borderStyle: "solid",
    borderRadius: 6,
    paddingTop: spacing["3"],
    paddingBottom: spacing["4"],
    paddingLeft: spacing["4"],
    paddingRight: spacing["4"],
    marginBottom: spacing["4"],
  };

  const cardTop = 9;
  const headingLine = base * 1.25;
  const headingTop = -(cardTop + headingLine / 2);

  const CardTitle = ({ children }: { children: React.ReactNode }) => (
    <Text
      minPresenceAhead={40}
      style={{
        alignSelf: "flex-start",
        marginTop: `${headingTop}pt`,
        marginBottom: spacing["2"],
        marginLeft: spacing["2"],
        paddingLeft: spacing["1.5"],
        paddingRight: spacing["1.5"],
        backgroundColor: "#ffffff",
        color: accent,
        fontSize: `${base}pt`,
        fontWeight: 700,
        lineHeight: 1.15,
      }}
    >
      {children}
    </Text>
  );

  const renderForm = (form: ShowForm) => {
    switch (form) {
      case "workExperiences":
        return (
          <View key={form} style={cardStyle}>
            <CardTitle>{formToHeading.workExperiences}</CardTitle>
            {workExperiences.map(({ company, jobTitle, date, descriptions }, idx) => (
              <View
                key={idx}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  marginTop: idx === 0 ? 0 : spacing["3.5"],
                }}
              >
                <Text
                  minPresenceAhead={45}
                  style={{ fontWeight: 700, fontSize: `${base + 0.5}pt`, color: DEFAULT_TEXT }}
                >
                  {company}
                </Text>
                <View
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    justifyContent: "space-between",
                    marginTop: spacing["0.5"],
                  }}
                >
                  <Text style={{ color: BODY_TEXT, flexGrow: 1, flexBasis: 0, paddingRight: spacing["2"] }}>
                    {jobTitle}
                  </Text>
                  <Text style={{ color: MUTED_TEXT, fontSize: `${base - 1}pt` }}>{date}</Text>
                </View>
                <View style={{ display: "flex", flexDirection: "column", marginTop: spacing["1.5"] }}>
                  <Bullets items={descriptions} color={BODY_TEXT} />
                </View>
              </View>
            ))}
          </View>
        );
      case "educations":
        return (
          <View key={form} style={cardStyle}>
            <CardTitle>{formToHeading.educations}</CardTitle>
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
                      fontSize={base - 0.5}
                    />
                  </View>
                )}
              </View>
            ))}
          </View>
        );
      case "projects":
        return (
          <View key={form} style={cardStyle}>
            <CardTitle>{formToHeading.projects}</CardTitle>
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
      case "skills":
        return (
          <View key={form} style={cardStyle}>
            <CardTitle>{formToHeading.skills}</CardTitle>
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
          <View key={form} style={cardStyle}>
            <CardTitle>{formToHeading.custom}</CardTitle>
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
        paddingTop: spacing["8"],
        paddingBottom: spacing["6"],
        paddingLeft: spacing["8"],
        paddingRight: spacing["8"],
      }}
    >
      {/* Header card */}
      <View
        style={{
          display: "flex",
          flexDirection: "column",
          borderWidth: 0.75,
          borderColor: "#cfcfcf",
          borderStyle: "solid",
          borderRadius: 6,
          paddingTop: spacing["4"],
          paddingBottom: spacing["4"],
          paddingLeft: spacing["4"],
          paddingRight: spacing["4"],
          marginBottom: spacing["5"],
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
        <ContactInline
          items={contacts}
          color={MUTED_TEXT}
          fontSize={base - 1}
          align="left"
          separator="•"
          isPDF={isPDF}
          style={{ marginTop: spacing["2"] }}
        />
      </View>

      {/* Summary card */}
      {profile.summary ? (
        <View style={cardStyle}>
          <CardTitle>Summary</CardTitle>
          <Text style={{ lineHeight: 1.45, color: BODY_TEXT }}>{profile.summary}</Text>
        </View>
      ) : null}

      {visibleForms.map(renderForm)}
    </TemplateDocument>
  );
};
