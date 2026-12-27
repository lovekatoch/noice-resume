import { Text, View } from "@react-pdf/renderer";
import { spacing } from "components/Resume/ResumePDF/styles";
import type { ShowForm } from "lib/redux/settingsSlice";
import {
  BODY_TEXT,
  Bullets,
  ContactColumn,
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

export const RhyhornLayout = ({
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

  const SectionHeading = ({ children }: { children: React.ReactNode }) => (
    <View
      minPresenceAhead={40}
      style={{ display: "flex", flexDirection: "column", borderBottomWidth: 1,
        borderBottomColor: accent,
        paddingBottom: spacing["1.5"],
        marginBottom: spacing["2.5"],
      }}
    >
      <Text
        style={{
          fontSize: `${base + 1.5}pt`,
          fontWeight: 700,
          color: DEFAULT_TEXT,
        }}
      >
        {children}
      </Text>
    </View>
  );

  const renderForm = (form: ShowForm) => {
    switch (form) {
      case "workExperiences":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <SectionHeading>{formToHeading.workExperiences}</SectionHeading>
            {workExperiences.map(({ company, jobTitle, date, descriptions }, idx) => (
              <View key={idx} style={{ display: "flex", flexDirection: "column", marginTop: idx === 0 ? 0 : spacing["4"] }}>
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
                <Text style={{ color: BODY_TEXT, marginTop: spacing["0.5"] }}>
                  {jobTitle}
                </Text>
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
                      fontWeight: 700,
                      flexGrow: 1,
                      flexBasis: 0,
                      paddingRight: spacing["2"],
                    }}
                  >
                    {school}
                  </Text>
                  <Text style={{ color: MUTED_TEXT, fontSize: `${base - 0.5}pt` }}>
                    {date}
                  </Text>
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
        paddingTop: spacing["14"],
        paddingBottom: spacing["12"],
        paddingLeft: spacing["14"], paddingRight: spacing["14"],
      }}
    >
      {(() => {
        const stackHeader =
          profile.name.length > 26 ||
          contacts.some((item) => item.label.length > 28);
        if (stackHeader) {
          return (
            <View style={{ display: "flex", flexDirection: "column" }}>
              <Text
                style={{
                  fontSize: `${base + 11}pt`,
                  fontWeight: 700,
                  color: DEFAULT_TEXT,
                  letterSpacing: "-0.2pt",
                }}
              >
                {profile.name}
              </Text>
              <ContactInline
                items={contacts}
                color={MUTED_TEXT}
                fontSize={base - 1}
                separator="•"
                isPDF={isPDF}
                style={{ marginTop: spacing["2"] }}
              />
            </View>
          );
        }
        return (
          <View
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "flex-start",
            }}
          >
            <Text
              style={{
                fontSize: `${base + 11}pt`,
                fontWeight: 700,
                color: DEFAULT_TEXT,
                letterSpacing: "-0.2pt",
                flexGrow: 1,
                flexBasis: 0,
                paddingRight: spacing["4"],
              }}
            >
              {profile.name}
            </Text>
            <View
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                width: "46%",
              }}
            >
              <ContactColumn
                items={contacts}
                color={MUTED_TEXT}
                align="flex-end"
                fontSize={base - 1}
                isPDF={isPDF}
              />
            </View>
          </View>
        );
      })()}

      <View
        style={{ display: "flex", flexDirection: "column", borderBottomWidth: 1.5,
          borderBottomColor: accent,
          marginTop: spacing["3.5"],
          marginBottom: spacing["4"],
        }}
      />

      {profile.summary ? (
        <View style={{ display: "flex", flexDirection: "column", marginBottom: spacing["5"] }}>
          <SectionHeading>Summary</SectionHeading>
          <Text style={{ lineHeight: 1.45, color: BODY_TEXT }}>{profile.summary}</Text>
        </View>
      ) : null}

      <View style={{ display: "flex", flexDirection: "column", gap: spacing["5"] }}>
        {visibleForms.map(renderForm)}
      </View>
    </TemplateDocument>
  );
};
