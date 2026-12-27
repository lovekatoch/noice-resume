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
  getVisibleForms,
  MUTED_TEXT,
  TemplateDocument,
  type TemplateLayoutProps,
} from "./shared";

const RULE = "#4a4a4a";

export const HarvardLayout = ({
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

  const SectionHeading = ({ children }: { children: React.ReactNode }) => (
    <View
      minPresenceAhead={40}
      style={{ display: "flex", flexDirection: "row",
        alignItems: "center",
        marginTop: spacing["5"],
        marginBottom: spacing["2.5"],
      }}
    >
      <View style={{ display: "flex", flexDirection: "column", flex: 1, borderBottomWidth: 0.8, borderBottomColor: RULE }} />
      <Text
        style={{
          fontSize: `${base + 3}pt`,
          fontWeight: 700,
          color: DEFAULT_TEXT,
          marginLeft: spacing["3"], marginRight: spacing["3"],
        }}
      >
        {children}
      </Text>
      <View style={{ display: "flex", flexDirection: "column", flex: 1, borderBottomWidth: 0.8, borderBottomColor: RULE }} />
    </View>
  );

  const renderForm = (form: ShowForm) => {
    switch (form) {
      case "workExperiences":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <SectionHeading>{formToHeading.workExperiences}</SectionHeading>
            {workExperiences.map(({ company, jobTitle, date, descriptions }, idx) => (
              <View key={idx} style={{ display: "flex", flexDirection: "column", marginTop: idx === 0 ? 0 : spacing["3.5"] }}>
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
                    {company}
                  </Text>
                  <Text style={{ color: MUTED_TEXT, fontSize: `${base - 0.5}pt` }}>
                    {date}
                  </Text>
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
            <SectionHeading>{formToHeading.educations}</SectionHeading>
            {educations.map(({ school, degree, gpa, date, descriptions = [] }, idx) => (
              <View key={idx} style={{ display: "flex", flexDirection: "column", marginTop: idx === 0 ? 0 : spacing["3"] }}>
                <View style={{ display: "flex", flexDirection: "row", justifyContent: "space-between" }}>
                  <Text
                    style={{
                      flexGrow: 1,
                      flexBasis: 0,
                      paddingRight: spacing["2"],
                      lineHeight: 1.35,
                    }}
                  >
                    <Text style={{ fontWeight: 700 }}>{school}</Text>
                    {degree ? (
                      <Text>{`, ${getDegreeLine({ degree, gpa })}`}</Text>
                    ) : null}
                  </Text>
                  <Text style={{ color: MUTED_TEXT, fontSize: `${base - 0.5}pt` }}>
                    {date}
                  </Text>
                </View>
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
            <SectionHeading>{formToHeading.projects}</SectionHeading>
            {projects.map(({ project, date, descriptions }, idx) => (
              <View key={idx} style={{ display: "flex", flexDirection: "column", marginTop: idx === 0 ? 0 : spacing["3"] }}>
                <View style={{ display: "flex", flexDirection: "row", justifyContent: "space-between" }}>
                  <Text
                    style={{
                      fontWeight: 700,
                      flexGrow: 1,
                      flexBasis: 0,
                      paddingRight: spacing["2"],
                    }}
                  >
                    {project}
                  </Text>
                  <Text style={{ color: MUTED_TEXT, fontSize: `${base - 0.5}pt` }}>
                    {date}
                  </Text>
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
            <SectionHeading>{formToHeading.skills}</SectionHeading>
            <Text style={{ lineHeight: 1.5, color: BODY_TEXT }}>
              {skills.descriptions.filter(Boolean).join(", ")}
            </Text>
          </View>
        );
      case "custom":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <SectionHeading>{formToHeading.custom}</SectionHeading>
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
        paddingTop: spacing["12"],
        paddingBottom: spacing["12"],
        paddingLeft: spacing["14"], paddingRight: spacing["14"],
      }}
    >
      <Text
        style={{
          fontSize: `${base + 19}pt`,
          fontWeight: 700,
          color: DEFAULT_TEXT,
          textAlign: "center",
          lineHeight: 1.1,
        }}
      >
        {profile.name}
      </Text>
      <ContactInline
        items={contacts}
        color={BODY_TEXT}
        fontSize={base - 1}
        align="center"
        separator="•"
        isPDF={isPDF}
        style={{ marginTop: spacing["2"] }}
      />

      {profile.summary ? (
        <View style={{ display: "flex", flexDirection: "column" }}>
          <SectionHeading>Summary</SectionHeading>
          <Text style={{ lineHeight: 1.45, color: BODY_TEXT }}>{profile.summary}</Text>
        </View>
      ) : null}

      {visibleForms.map(renderForm)}
    </TemplateDocument>
  );
};
