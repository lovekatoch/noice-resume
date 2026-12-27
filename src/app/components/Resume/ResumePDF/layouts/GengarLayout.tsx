import { Text, View } from "@react-pdf/renderer";
import { spacing } from "components/Resume/ResumePDF/styles";
import type { ShowForm } from "lib/redux/settingsSlice";
import {
  BODY_TEXT,
  Bullets,
  ContactColumn,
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

export const GengarLayout = ({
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
  const onSidebar = getReadableTextColor(themeColor);
  const accent = getReadableAccent(themeColor);
  const nameFontSize =
    profile.name.length > 30
      ? base + 2
      : profile.name.length > 20
      ? base + 5
      : base + 9;
  const longContact = contacts.some((item) => item.label.length > 28);
  const sidebarForms = visibleForms.filter((form) => SIDEBAR_FORMS.includes(form));
  const mainForms = visibleForms.filter((form) => !SIDEBAR_FORMS.includes(form));

  const SidebarHeading = ({
    children,
    first = false,
  }: {
    children: React.ReactNode;
    first?: boolean;
  }) => (
    <Text
      style={{
        fontSize: `${base + 1.5}pt`,
        fontWeight: 700,
        color: onSidebar,
        marginTop: first ? 0 : spacing["5"],
        marginBottom: spacing["2"],
      }}
    >
      {children}
    </Text>
  );

  const MainHeading = ({ children }: { children: React.ReactNode }) => (
    <View
      minPresenceAhead={40}
      style={{ display: "flex", flexDirection: "column", borderBottomWidth: 1,
        borderBottomColor: accent,
        paddingBottom: spacing["1.5"],
        marginBottom: spacing["2.5"],
      }}
    >
      <Text style={{ fontSize: `${base + 2}pt`, fontWeight: 700, color: accent }}>
        {children}
      </Text>
    </View>
  );

  const renderSidebarForm = (form: ShowForm, first: boolean) => {
    switch (form) {
      case "skills":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <SidebarHeading first={first}>{formToHeading.skills}</SidebarHeading>
            <View style={{ display: "flex", flexDirection: "column", gap: spacing["1"] }}>
              {skills.descriptions
                .filter((item) => item && item.trim().length > 0)
                .map((item, idx) => (
                  <Text
                    key={idx}
                    style={{
                      color: onSidebar,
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
            <SidebarHeading first={first}>{formToHeading.educations}</SidebarHeading>
            {educations.map(({ school, degree, gpa, date, descriptions = [] }, idx) => (
              <View key={idx} style={{ display: "flex", flexDirection: "column", marginTop: idx === 0 ? 0 : spacing["3"] }}>
                <Text
                  style={{
                    fontWeight: 700,
                    color: onSidebar,
                    fontSize: `${base - 0.5}pt`,
                  }}
                >
                  {school}
                </Text>
                <Text
                  style={{
                    color: onSidebar,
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
                      color: onSidebar,
                      fontSize: `${base - 1}pt`,
                      marginTop: spacing["0.5"],
                    }}
                  >
                    {date}
                  </Text>
                ) : null}
                {descriptions.length > 0 && (
                  <View style={{ display: "flex", flexDirection: "column", marginTop: spacing["1.5"] }}>
                    <Bullets
                      items={descriptions}
                      color={onSidebar}
                      bulletColor={onSidebar}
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
            <SidebarHeading first={first}>{formToHeading.custom}</SidebarHeading>
            <View style={{ display: "flex", flexDirection: "column", gap: spacing["1"] }}>
              {custom.descriptions
                .filter((item) => item && item.trim().length > 0)
                .map((item, idx) => (
                  <Text
                    key={idx}
                    style={{
                      color: onSidebar,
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

  const renderMainForm = (form: ShowForm) => {
    switch (form) {
      case "workExperiences":
        return (
          <View key={form} style={{ display: "flex", flexDirection: "column" }}>
            <MainHeading>{formToHeading.workExperiences}</MainHeading>
            {workExperiences.map(({ company, jobTitle, date, descriptions }, idx) => (
              <View key={idx} style={{ display: "flex", flexDirection: "column", marginTop: idx === 0 ? 0 : spacing["4"] }}>
                <Text minPresenceAhead={45} style={{ fontWeight: 700, fontSize: `${base + 0.5}pt` }}>{company}</Text>
                <View
                  style={{ display: "flex", flexDirection: "row",
                    justifyContent: "space-between",
                    marginTop: spacing["0.5"],
                  }}
                >
                  <Text style={{ color: BODY_TEXT }}>{jobTitle}</Text>
                  <Text style={{ color: MUTED_TEXT, fontSize: `${base - 1}pt` }}>{date}</Text>
                </View>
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
            <MainHeading>{formToHeading.projects}</MainHeading>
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
      pageStyle={{ flexDirection: "row", padding: 0 }}
    >
      {/* Coloured sidebar */}
      <View
        style={{ display: "flex", width: "34%",
          backgroundColor: themeColor,
          paddingTop: spacing["12"],
          paddingBottom: spacing["10"],
          paddingLeft: spacing["6"], paddingRight: spacing["6"],
          flexDirection: "column",
        }}
      >
        <Text
          style={{
            fontSize: `${nameFontSize}pt`,
            fontWeight: 700,
            color: onSidebar,
            letterSpacing: "-0.2pt",
            lineHeight: 1.15,
          }}
        >
          {profile.name}
        </Text>
        <View style={{ display: "flex", flexDirection: "column", marginTop: spacing["2.5"] }}>
          <ContactColumn items={contacts} color={onSidebar} align="flex-start" fontSize={longContact ? base - 1.5 : base - 1} isPDF={isPDF} />
        </View>
        {sidebarForms.map((form, idx) => (
          <View key={form} style={{ display: "flex", flexDirection: "column", marginTop: idx === 0 ? spacing["7"] : 0 }}>
            {renderSidebarForm(form, false)}
          </View>
        ))}
      </View>

      {/* Main column */}
      <View
        style={{ display: "flex", flex: 1,
          paddingTop: spacing["12"],
          paddingBottom: spacing["10"],
          paddingLeft: spacing["8"], paddingRight: spacing["8"],
          backgroundColor: "#ffffff",
          flexDirection: "column",
        }}
      >
        {profile.summary ? (
          <View style={{ display: "flex", flexDirection: "column", marginBottom: spacing["5"] }}>
            <MainHeading>Summary</MainHeading>
            <Text style={{ lineHeight: 1.45, color: BODY_TEXT }}>{profile.summary}</Text>
          </View>
        ) : null}
        <View style={{ display: "flex", flexDirection: "column", gap: spacing["5"] }}>
          {mainForms.map(renderMainForm)}
        </View>
      </View>
    </TemplateDocument>
  );
};
