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

export const AzurillLayout = ({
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
  const sidebarForms = visibleForms.filter((form) => SIDEBAR_FORMS.includes(form));
  const mainForms = visibleForms.filter((form) => !SIDEBAR_FORMS.includes(form));

  const Heading = ({ children, first = false }: { children: React.ReactNode; first?: boolean }) => (
    <Text
      minPresenceAhead={40}
      style={{
        fontSize: `${base + 1.5}pt`,
        fontWeight: 700,
        color: accent,
        marginTop: first ? 0 : spacing["5"],
        marginBottom: spacing["2"],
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
            <Heading first={first}>{formToHeading.skills}</Heading>
            <View style={{ display: "flex", flexDirection: "column", gap: spacing["1"] }}>
              {skills.descriptions
                .filter((item) => item && item.trim().length > 0)
                .map((item, idx) => (
                  <Text key={idx} style={{ color: BODY_TEXT, lineHeight: 1.35, fontSize: `${base - 0.5}pt` }}>
                    {item}
                  </Text>
                ))}
            </View>
          </View>
        );
      case "educations":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <Heading first={first}>{formToHeading.educations}</Heading>
            {educations.map(({ school, degree, gpa, date, descriptions = [] }, idx) => (
              <View key={idx} style={{ display: "flex", flexDirection: "column", marginTop: idx === 0 ? 0 : spacing["3"] }}>
                <Text style={{ fontWeight: 700, fontSize: `${base - 0.5}pt` }}>{school}</Text>
                <Text style={{ color: BODY_TEXT, fontSize: `${base - 1}pt`, marginTop: spacing["0.5"] }}>
                  {getDegreeLine({ degree, gpa })}
                </Text>
                {date ? (
                  <Text style={{ color: MUTED_TEXT, fontSize: `${base - 1}pt`, marginTop: spacing["0.5"] }}>
                    {date}
                  </Text>
                ) : null}
                {descriptions.length > 0 && (
                  <View style={{ display: "flex", flexDirection: "column", marginTop: spacing["1.5"] }}>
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
            <Heading first={first}>{formToHeading.custom}</Heading>
            <View style={{ display: "flex", flexDirection: "column", gap: spacing["1"] }}>
              {custom.descriptions
                .filter((item) => item && item.trim().length > 0)
                .map((item, idx) => (
                  <Text key={idx} style={{ color: BODY_TEXT, lineHeight: 1.35, fontSize: `${base - 0.5}pt` }}>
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

  const renderMainForm = (form: ShowForm) => {
    switch (form) {
      case "workExperiences":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <Heading>{formToHeading.workExperiences}</Heading>
            {workExperiences.map(({ company, jobTitle, date, descriptions }, idx) => (
              <View
                key={idx}
                style={{ display: "flex", flexDirection: "row", marginTop: idx === 0 ? 0 : spacing["1"] }}
              >
                <View style={{ display: "flex", flexDirection: "column", width: spacing["5"], alignItems: "center" }}>
                  <View
                    style={{ display: "flex", flexDirection: "column", width: "8pt",
                      height: "8pt",
                      borderRadius: "4pt",
                      borderWidth: 1.5,
                      borderColor: accent,
                      backgroundColor: "#ffffff",
                      marginTop: "2pt",
                    }}
                  />
                  {idx < workExperiences.length - 1 && (
                    <View
                      style={{ display: "flex", flexDirection: "column", width: 1,
                        flexGrow: 1,
                        backgroundColor: FAINT_LINE,
                        marginTop: spacing["1"],
                      }}
                    />
                  )}
                </View>
                <View style={{ display: "flex", flexDirection: "column", flex: 1, paddingBottom: spacing["4"] }}>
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
                    <Text style={{ color: MUTED_TEXT, fontSize: `${base - 1}pt` }}>
                      {date}
                    </Text>
                  </View>
                  <Text style={{ color: BODY_TEXT, marginTop: spacing["0.5"] }}>{jobTitle}</Text>
                  <View style={{ display: "flex", flexDirection: "column", marginTop: spacing["1.5"] }}>
                    <Bullets items={descriptions} color={BODY_TEXT} />
                  </View>
                </View>
              </View>
            ))}
          </View>
        );
      case "projects":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <Heading>{formToHeading.projects}</Heading>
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
      pageStyle={{ flexDirection: "column", padding: 0 }}
    >
      <View
        style={{ display: "flex", flexDirection: "column", paddingTop: spacing["10"],
          paddingBottom: spacing["5"],
          paddingLeft: spacing["12"], paddingRight: spacing["12"],
          alignItems: "center",
        }}
      >
        <Text
          style={{
            fontSize: `${base + 13}pt`,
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
          align="center"
          separator="•"
          isPDF={isPDF}
          style={{ marginTop: spacing["2"] }}
        />
      </View>

      <View style={{ display: "flex", flexDirection: "column", height: 1, backgroundColor: FAINT_LINE }} />

      <View style={{ display: "flex", flexDirection: "row", paddingLeft: spacing["12"], paddingRight: spacing["12"], paddingTop: spacing["6"] }}>
        {sidebarForms.length > 0 && (
          <View style={{ display: "flex", flexDirection: "column", width: "31%", paddingRight: spacing["6"] }}>
            {sidebarForms.map((form, idx) => renderSidebarForm(form, idx === 0))}
          </View>
        )}
        <View style={{ display: "flex", flexDirection: "column", flex: 1, paddingBottom: spacing["8"] }}>
          {profile.summary ? (
            <View style={{ display: "flex", flexDirection: "column", marginBottom: spacing["5"] }}>
              <Heading first={true}>Summary</Heading>
              <Text style={{ lineHeight: 1.45, color: BODY_TEXT }}>{profile.summary}</Text>
            </View>
          ) : null}
          {mainForms.map((form, idx) => {
            const node = renderMainForm(form);
            if (!node) return null;
            const isFirstBlock = !profile.summary && idx === 0;
            return isFirstBlock ? (
              <View key={form} style={{ display: "flex", flexDirection: "column" }}>{node}</View>
            ) : (
              <View key={form} style={{ display: "flex", flexDirection: "column" }}>{node}</View>
            );
          })}
        </View>
      </View>
    </TemplateDocument>
  );
};
