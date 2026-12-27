import { ExpanderWithHeightTransition } from "components/ExpanderWithHeightTransition";
import {
  DeleteIconButton,
  MoveIconButton,
  CollapseIconButton,
} from "components/ResumeForm/Form/IconButton";
import { useAppDispatch, useAppSelector } from "lib/redux/hooks";
import {
  changeFormHeading,
  changeFormOrder,
  changeShowForm,
  selectHeadingByForm,
  selectIsFirstForm,
  selectIsLastForm,
  selectShowByForm,
  selectThemeColor,
  ShowForm,
} from "lib/redux/settingsSlice";
import {
  BuildingOfficeIcon,
  AcademicCapIcon,
  LightBulbIcon,
  WrenchIcon,
  PlusSmallIcon,
  RectangleStackIcon,
} from "@heroicons/react/24/outline";
import {
  addSectionInForm,
  deleteSectionInFormByIdx,
  moveSectionInForm,
  selectWorkExperiences,
  selectEducations,
  selectProjects,
  selectSkills,
  selectCustom,
} from "lib/redux/resumeSlice";
import { useSound } from "lib/sound/provider";
import { captureFirstSectionAdded, captureFormFieldEdited } from "lib/analytics";

/**
 * BaseForm is the bare bone form, i.e. just the outline with no title and no control buttons.
 * ProfileForm uses this to compose its outline.
 */
export const BaseForm = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <section
    className={`flex w-full flex-col gap-3 border ${className}`}
    style={{
      backgroundColor: "var(--surface)",
      borderColor: "rgba(15,23,42,0.06)",
      borderRadius: 18,
      boxShadow: "0 1px 2px rgba(15,23,42,0.04), 0 12px 30px -18px rgba(15,23,42,0.18)",
      padding: "18px",
      marginBottom: "12px",
    }}
  >
    {children}
  </section>
);

const FORM_TO_ICON: { [section in ShowForm]: typeof BuildingOfficeIcon } = {
  workExperiences: BuildingOfficeIcon,
  educations: AcademicCapIcon,
  projects: LightBulbIcon,
  skills: WrenchIcon,
  custom: WrenchIcon,
};

export const Form = ({
  form,
  addButtonText,
  showDelete,
  onDelete,
  children,
}: {
  form: ShowForm;
  addButtonText?: string;
  showDelete?: boolean;
  onDelete?: () => void;
  children: React.ReactNode;
}) => {
  const showForm = useAppSelector(selectShowByForm(form));
  const heading = useAppSelector(selectHeadingByForm(form));
  const { play } = useSound();

  const dispatch = useAppDispatch();
  const setShowForm = (showForm: boolean) => {
    dispatch(changeShowForm({ field: form, value: showForm }));
    void play(showForm ? "overlay.expand" : "overlay.collapse");
  };
  const setHeading = (heading: string) => {
    dispatch(changeFormHeading({ field: form, value: heading }));
  };

  const isFirstForm = useAppSelector(selectIsFirstForm(form));
  const isLastForm = useAppSelector(selectIsLastForm(form));
  const themeColor = useAppSelector(selectThemeColor) || "#1E3A5F";

  const workExperiences = useAppSelector(selectWorkExperiences);
  const educations = useAppSelector(selectEducations);
  const projects = useAppSelector(selectProjects);
  const skills = useAppSelector(selectSkills);
  const custom = useAppSelector(selectCustom);

  const sectionCount = (() => {
    switch (form) {
      case "workExperiences": return workExperiences.length;
      case "educations": return educations.length;
      case "projects": return projects.length;
      case "skills": return skills.descriptions.length;
      case "custom": return custom.descriptions.length;
      default: return 0;
    }
  })();

  const handleMoveClick = (type: "up" | "down") => {
    dispatch(changeFormOrder({ form, type }));
  };

  const Icon = FORM_TO_ICON[form];

  return (
    <BaseForm
      className={`relative transition-opacity duration-200 ${
        showForm ? "pb-4" : "pb-2"
      }`}
    >
      <div
        className="flex items-center justify-between gap-2"
        onClick={() => setShowForm(!showForm)}
      >
        <div className="flex grow cursor-pointer items-center gap-2 min-w-0">
          <Icon className="h-5 w-5 shrink-0" style={{ color: "var(--accent)" }} aria-hidden="true" />
          <input
            type="text"
            className="block w-full cursor-pointer border-b border-transparent text-base font-semibold outline-none"
            style={{ color: "var(--fg)" }}
            value={heading}
            onChange={(e) => setHeading(e.target.value)}
          />
          {sectionCount > 0 && (
            <div className="flex items-center gap-0.5 shrink-0 ml-1" style={{ color: "var(--accent)" }}>
              <RectangleStackIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-xs font-semibold leading-none">{sectionCount}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
          {showDelete && onDelete && (
            <DeleteIconButton onClick={onDelete} tooltipText="Delete section" />
          )}
          {!isFirstForm && (
            <MoveIconButton type="up" onClick={handleMoveClick} />
          )}
          {!isLastForm && (
            <MoveIconButton type="down" onClick={handleMoveClick} />
          )}
          <CollapseIconButton expanded={showForm} setExpanded={setShowForm} />
        </div>
      </div>
      <ExpanderWithHeightTransition expanded={showForm}>
        {children}
      </ExpanderWithHeightTransition>
      {showForm && addButtonText && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => {
              const totalEntries =
                workExperiences.length + educations.length +
                projects.length + skills.descriptions.length + custom.descriptions.length;
              if (totalEntries === 3) {
                captureFirstSectionAdded({ sectionType: form });
              }
              captureFormFieldEdited({ sectionType: form, fieldName: "item", action: "add" });
              dispatch(addSectionInForm({ form }));
              void play("interaction.tap");
            }}
            className="w-full rounded-[12px] border border-dashed py-2.5 text-sm font-medium transition-colors hover:bg-[var(--accent-light)]"
            style={{
              borderColor: "var(--border-strong)",
              color: "var(--accent)",
            }}
          >
            <PlusSmallIcon
              className="-ml-0.5 mr-1.5 h-4 w-4 inline"
              aria-hidden="true"
            />
            {addButtonText}
          </button>
        </div>
      )}
    </BaseForm>
  );
};

export const FormSection = ({
  form,
  idx,
  showMoveUp,
  showMoveDown,
  showDelete,
  deleteButtonTooltipText,
  onDelete,
  children,
}: {
  form: ShowForm;
  idx: number;
  showMoveUp: boolean;
  showMoveDown: boolean;
  showDelete: boolean;
  deleteButtonTooltipText: string;
  onDelete?: () => void;
  children: React.ReactNode;
}) => {
  const dispatch = useAppDispatch();
  const handleDeleteClick = () => {
    captureFormFieldEdited({ sectionType: form, fieldName: "item", action: "delete" });
    if (onDelete) {
      onDelete();
    } else {
      dispatch(deleteSectionInFormByIdx({ form, idx }));
    }
  };
  const handleMoveClick = (direction: "up" | "down") => {
    dispatch(moveSectionInForm({ form, direction, idx }));
  };

  return (
    <div
      className="relative flex flex-col gap-3 rounded-lg p-4 form-section-card form-section-enter"
    >
      {children}
      <div className="absolute right-2 top-2 flex gap-0.5">
        <div
          className={`transition-all duration-300 ${
            showMoveUp ? "" : "invisible opacity-0"
          }`}
        >
          <MoveIconButton
            type="up"
            size="small"
            onClick={handleMoveClick}
          />
        </div>
        <div
          className={`transition-all duration-300 ${
            showMoveDown ? "" : "invisible opacity-0"
          }`}
        >
          <MoveIconButton
            type="down"
            size="small"
            onClick={handleMoveClick}
          />
        </div>
        <div
          className={`transition-all duration-300 ${
            showDelete ? "" : "invisible opacity-0"
          }`}
        >
          <DeleteIconButton
            onClick={handleDeleteClick}
            tooltipText={deleteButtonTooltipText}
          />
        </div>
      </div>
    </div>
  );
};
