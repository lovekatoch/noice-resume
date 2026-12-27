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
  getVisibleForms,
  MUTED_TEXT,
  SkillColumns,
  TemplateDocument,
  type TemplateLayoutProps,
} from "./shared";

const SectionHeading = ({ children }: { children: React.ReactNode }) => (
  <Text
    minPresenceAhead={40}
    style={{
      fontSize: "13pt",
      fontWeight: 700,
      color: DEFAULT_TEXT,
      letterSpacing: "-0.1pt",
      marginBottom: spacing["2"],
    }}
  >
    {children}
  </Text>
);

export const OnyxLayout = ({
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

  const renderForm = (form: ShowForm) => {
    switch (form) {
      case "workExperiences":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <SectionHeading>{formToHeading.workExperiences}</SectionHeading>
            {workExperiences.map(({ company, jobTitle, date, descriptions }, idx) => {
              const hideCompany =
                idx > 0 && company === workExperiences[idx - 1].company;
              return (
                <View
                  key={idx}
                  style={{ display: "flex", flexDirection: "column", marginTop: idx === 0 ? 0 : spacing["4"] }}
                >
                  {!hideCompany && (
                    <Text minPresenceAhead={45} style={{ fontWeight: 700, fontSize: `${base + 0.5}pt` }}>
                      {company}
                    </Text>
                  )}
                  <View
                    style={{ display: "flex", flexDirection: "row",
                      justifyContent: "space-between",
                      marginTop: hideCompany ? 0 : spacing["0.5"],
                    }}
                  >
                    <Text style={{ color: BODY_TEXT }}>{jobTitle}</Text>
                    <Text style={{ color: MUTED_TEXT, fontSize: `${base - 0.5}pt` }}>
                      {date}
                    </Text>
                  </View>
                  <View style={{ display: "flex", flexDirection: "column", marginTop: spacing["1.5"] }}>
                    <Bullets items={descriptions} color={BODY_TEXT} />
                  </View>
                </View>
              );
            })}
          </View>
        );
      case "educations":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <SectionHeading>{formToHeading.educations}</SectionHeading>
            {educations.map(({ school, degree, gpa, date, descriptions = [] }, idx) => {
              const hideSchool = idx > 0 && school === educations[idx - 1].school;
              return (
                <View key={idx} style={{ display: "flex", flexDirection: "column", marginTop: idx === 0 ? 0 : spacing["3"] }}>
                  {!hideSchool && (
                    <Text style={{ fontWeight: 700 }}>{school}</Text>
                  )}
                  <View
                    style={{ display: "flex", flexDirection: "row",
                      justifyContent: "space-between",
                      marginTop: hideSchool ? 0 : spacing["0.5"],
                    }}
                  >
                    <Text style={{ color: BODY_TEXT }}>{getDegreeLine({ degree, gpa })}</Text>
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
              );
            })}
          </View>
        );
      case "projects":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <SectionHeading>{formToHeading.projects}</SectionHeading>
            {projects.map(({ project, date, descriptions }, idx) => (
              <View key={idx} style={{ display: "flex", flexDirection: "column", marginTop: idx === 0 ? 0 : spacing["3"] }}>
                <View style={{ display: "flex", flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={{ fontWeight: 700 }}>{project}</Text>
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
      <View style={{ display: "flex", flexDirection: "column", gap: spacing["1.5"] }}>
        <Text
          style={{
            fontSize: `${base + 12}pt`,
            fontWeight: 700,
            color: DEFAULT_TEXT,
            letterSpacing: "-0.3pt",
          }}
        >
          {profile.name}
        </Text>
        <ContactInline items={contacts} color={MUTED_TEXT} fontSize={base - 1} separator="•" isPDF={isPDF} />
      </View>

      <View
        style={{ display: "flex", flexDirection: "column", height: 1,
          backgroundColor: accent,
          marginTop: spacing["3.5"],
          marginBottom: spacing["5"],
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
