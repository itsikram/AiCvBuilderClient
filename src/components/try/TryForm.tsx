import { useTranslation } from "react-i18next";
import { CheckboxField, EditorSection, Grid, SelectField, TextAreaField, TextField } from "@/components/editor/fields";
import { ItemList } from "@/components/editor/ItemList";
import { TagInput } from "@/components/editor/TagInput";
import { formatBdMobile } from "@/lib/phone";
import { EDUCATION_LEVELS, newEducation, newExperience } from "@/lib/resume/model";
import type { ResumeContent } from "@/types";

interface Props {
  content: ResumeContent;
  setContent: (recipe: (content: ResumeContent) => ResumeContent) => void;
}

const join = (...parts: Array<string | undefined>) => parts.map((part) => part?.trim()).filter(Boolean).join(", ");
const isSchool = (level?: string) => level === "ssc" || level === "hsc";

/**
 * A short version of the editor's form (components/editor/sections.tsx) without the photo and the AI
 * buttons, which need an account. The maxLength values are the API's own limits, so text that fits
 * here can always be saved after sign-up.
 */
export function TryForm({ content, setContent }: Props) {
  const { t } = useTranslation();
  const p = content.personalInfo;
  const setInfo = (key: "fullName" | "jobTitle" | "phone" | "email" | "location") => (value: string) =>
    setContent((c) => ({ ...c, personalInfo: { ...c.personalInfo, [key]: value } }));
  const levelName = (level?: string) => (level ? t(`cv.levels.${level}`, { defaultValue: level }) : "");

  return (
    <>
      <EditorSection title={t("tryCv.form.about")}>
        <Grid>
          <TextField label={t("editor.personal.fullName")} value={p.fullName} onChange={setInfo("fullName")} autoComplete="name" maxLength={120} />
          <TextField
            label={t("editor.personal.jobTitle")}
            value={p.jobTitle}
            onChange={setInfo("jobTitle")}
            placeholder={t("editor.personal.jobTitlePlaceholder")}
            autoComplete="organization-title"
            maxLength={120}
          />
          <TextField
            label={t("editor.personal.phone")}
            value={p.phone}
            onChange={setInfo("phone")}
            onBlur={(e) => {
              const formatted = formatBdMobile(e.target.value);
              if (formatted !== e.target.value) setInfo("phone")(formatted);
            }}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder={t("editor.personal.phonePlaceholder")}
            maxLength={40}
          />
          <TextField label={t("editor.personal.email")} value={p.email} onChange={setInfo("email")} type="email" inputMode="email" autoComplete="email" maxLength={200} />
        </Grid>
        <TextField
          label={t("editor.personal.location")}
          value={p.location}
          onChange={setInfo("location")}
          placeholder={t("editor.personal.locationPlaceholder")}
          autoComplete="street-address"
          maxLength={200}
        />
        <TextAreaField
          label={t("editor.objective.title")}
          hint={t("editor.objective.hint")}
          placeholder={t("editor.objective.placeholder")}
          value={content.careerObjective}
          onChange={(careerObjective) => setContent((c) => ({ ...c, careerObjective }))}
          rows={3}
          maxLength={2000}
        />
      </EditorSection>

      <EditorSection title={t("editor.education.title")} hint={t("editor.education.hint")}>
        <ItemList
          items={content.education}
          onChange={(education) => setContent((c) => ({ ...c, education }))}
          create={() => newEducation()}
          addLabel={t("editor.education.add")}
          empty={t("editor.education.empty")}
          summary={(e) => join(e.degree, e.institution, e.passingYear)}
          fallbackName={(i) => t("editor.education.item", { n: i + 1 })}
          render={(e, update) => (
            <>
              <Grid>
                <SelectField
                  label={t("editor.education.level")}
                  value={e.level || "other"}
                  onChange={(level) => update({ level, gpaScale: isSchool(level) ? "5.00" : e.gpaScale === "5.00" ? "4.00" : e.gpaScale })}
                  options={EDUCATION_LEVELS.map((level) => ({ value: level, label: levelName(level) }))}
                />
                <TextField
                  label={t("editor.education.degree")}
                  value={e.degree}
                  onChange={(degree) => update({ degree })}
                  placeholder={isSchool(e.level) ? levelName(e.level) : t("editor.education.degreePlaceholder")}
                  maxLength={200}
                />
                <TextField
                  label={t("editor.education.group")}
                  value={e.field}
                  onChange={(field) => update({ field })}
                  placeholder={isSchool(e.level) ? t("editor.education.groupPlaceholderSchool") : t("editor.education.groupPlaceholder")}
                  maxLength={200}
                />
                <TextField label={t("editor.education.institution")} value={e.institution} onChange={(institution) => update({ institution })} maxLength={200} />
                <TextField
                  label={t("editor.education.board")}
                  value={e.board}
                  onChange={(board) => update({ board })}
                  placeholder={isSchool(e.level) ? t("editor.education.boardPlaceholderSchool") : t("editor.education.boardPlaceholder")}
                  maxLength={120}
                />
                <TextField
                  label={t("editor.education.passingYear")}
                  value={e.passingYear}
                  onChange={(year) => update({ passingYear: year.replace(/[^\d০-৯]/g, "").slice(0, 4) })}
                  inputMode="numeric"
                  placeholder="2024"
                />
                <div className="grid grid-cols-[1fr_6rem] gap-2">
                  <TextField
                    label={t("editor.education.result")}
                    value={e.gpa}
                    onChange={(gpa) => update({ gpa })}
                    inputMode="decimal"
                    placeholder={isSchool(e.level) ? "5.00" : "3.50"}
                    maxLength={40}
                  />
                  <SelectField
                    label={t("editor.education.scale")}
                    value={e.gpaScale ?? ""}
                    onChange={(gpaScale) => update({ gpaScale })}
                    options={["5.00", "4.00", ""].map((value) => ({ value, label: value || "—" }))}
                  />
                </div>
              </Grid>
            </>
          )}
        />
      </EditorSection>

      <EditorSection title={t("editor.experience.title")} hint={t("tryCv.form.jobHint")}>
        <ItemList
          items={content.experience}
          onChange={(experience) => setContent((c) => ({ ...c, experience }))}
          create={newExperience}
          addLabel={t("editor.experience.add")}
          summary={(e) => join(e.position, e.company)}
          fallbackName={(i) => t("editor.experience.item", { n: i + 1 })}
          render={(e, update) => (
            <>
              <Grid>
                <TextField label={t("editor.experience.position")} value={e.position} onChange={(position) => update({ position })} maxLength={200} />
                <TextField label={t("editor.experience.company")} value={e.company} onChange={(company) => update({ company })} maxLength={200} />
                <TextField label={t("editor.experience.start")} type="month" value={e.startDate} onChange={(startDate) => update({ startDate })} maxLength={40} />
                {!e.current && <TextField label={t("editor.experience.end")} type="month" value={e.endDate} onChange={(endDate) => update({ endDate })} maxLength={40} />}
              </Grid>
              <CheckboxField label={t("editor.experience.current")} checked={e.current} onChange={(current) => update({ current, endDate: current ? "" : e.endDate })} />
              <TextAreaField
                label={t("tryCv.form.duties")}
                hint={t("tryCv.form.dutiesHint")}
                placeholder={t("editor.experience.dutyPlaceholder")}
                value={e.bullets.join("\n")}
                onChange={(text) => update({ bullets: text.split("\n") })}
                rows={4}
                maxLength={1000}
              />
            </>
          )}
        />
      </EditorSection>

      <EditorSection title={t("editor.skills.title")}>
        <TagInput
          label={t("editor.skills.title")}
          values={content.skills}
          onChange={(skills) => setContent((c) => ({ ...c, skills: skills.map((skill) => skill.slice(0, 100)) }))}
          placeholder={t("editor.skills.placeholder")}
          hint={t("editor.skills.hint")}
        />
      </EditorSection>
    </>
  );
}
