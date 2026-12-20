import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, DatePicker, FormField, Input, Textarea } from "@tantuui/react";
import { Select } from "../../components/common/Select";
import { PageHeader } from "../../components/common/PageHeader";
import { DemoNotice, FormSection } from "../../components/common/Forms";
import { ErrorState } from "../../components/common/States";
import { designations, employmentTypes, locations, TODAY, workArrangements } from "../../data/data";
import { useDemoData } from "../../app/providers/DemoData";
import { fullName, parseISO, toISO } from "../../lib/format";
import type { Employee, EmploymentType, WorkArrangement } from "../../types";
import { employeesListPath } from "./listState";

type Draft = Omit<Employee, "status" | "dateOfBirth"> & { status: Employee["status"]; dateOfBirth: string };
type Errors = Partial<Record<keyof Draft, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Used for both /employees/new and /employees/:id/edit. */
export function EmployeeFormPage({ mode }: { mode: "new" | "edit" }) {
  const { employeeId } = useParams();
  const { employees, departments, getEmployee, addEmployee, updateEmployee } = useDemoData();
  const navigate = useNavigate();
  const existing = mode === "edit" && employeeId ? getEmployee(employeeId) : undefined;

  const nextId = useMemo(() => {
    const max = Math.max(...employees.map((e) => Number(e.id.replace("EMP-", ""))));
    return `EMP-${max + 1}`;
  }, [employees]);

  const [draft, setDraft] = useState<Draft>(
    () =>
      existing ?? {
        id: nextId, firstName: "", lastName: "", email: "", phone: "", designation: "", departmentId: "",
        location: locations[0], status: "Probation", joinDate: TODAY, managerId: null,
        employmentType: "Full-time", workArrangement: "Hybrid", dateOfBirth: "1990-01-01", notes: "",
      },
  );
  const [errors, setErrors] = useState<Errors>({});
  const [draftSaved, setDraftSaved] = useState(false);

  if (mode === "edit" && !existing) {
    return <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full"><ErrorState title="Employee not found" description="This employee may have been removed." /></div>;
  }

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setDraftSaved(false);
  };

  const validate = (): boolean => {
    const next: Errors = {};
    if (!draft.firstName.trim()) next.firstName = "First name is required";
    if (!draft.lastName.trim()) next.lastName = "Last name is required";
    if (!EMAIL.test(draft.email)) next.email = "Enter a valid work email";
    if (!draft.id.trim()) next.id = "Employee ID is required";
    else if (mode === "new" && employees.some((e) => e.id === draft.id.trim())) next.id = "This employee ID is already in use";
    if (!draft.designation) next.designation = "Choose a designation";
    if (!draft.departmentId) next.departmentId = "Choose a department";
    if (!draft.joinDate) next.joinDate = "Joining date is required";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    const record: Employee = { ...draft, id: draft.id.trim(), firstName: draft.firstName.trim(), lastName: draft.lastName.trim() };
    if (mode === "new") addEmployee(record);
    else updateEmployee(record);
    navigate(`/employees/${record.id}`);
  };

  const title = mode === "new" ? "Add employee" : `Edit ${fullName(draft)}`;
  const managers = employees.filter((e) => e.id !== draft.id && e.status !== "Inactive");

  return (
    <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
      <PageHeader
        title={title}
        description={mode === "new" ? "Create a new employee record." : "Update this employee's details."}
        breadcrumbs={[
          { label: "Employees", to: employeesListPath() },
          ...(existing ? [{ label: fullName(existing), to: `/employees/${existing.id}` }] : []),
          { label: mode === "new" ? "Add employee" : "Edit" },
        ]}
      />
      <DemoNotice>Demo only: the record is kept in memory and is lost when you refresh.</DemoNotice>

      <div className="tui-flex tui-flex-col tui-gap-5 tui-pb-24">
        <FormSection title="Personal" description="Basic contact details.">
          <FormField label="First name" required htmlFor="f-first" errorText={errors.firstName}>
            <Input intent="primary" id="f-first" value={draft.firstName} isInvalid={!!errors.firstName} onChange={(e) => set("firstName", e.target.value)} />
          </FormField>
          <FormField label="Last name" required htmlFor="f-last" errorText={errors.lastName}>
            <Input intent="primary" id="f-last" value={draft.lastName} isInvalid={!!errors.lastName} onChange={(e) => set("lastName", e.target.value)} />
          </FormField>
          <FormField label="Work email" required htmlFor="f-email" errorText={errors.email}>
            <Input intent="primary" id="f-email" type="email" value={draft.email} isInvalid={!!errors.email} onChange={(e) => set("email", e.target.value)} />
          </FormField>
          <FormField label="Phone" htmlFor="f-phone">
            <Input intent="primary" id="f-phone" type="tel" value={draft.phone} onChange={(e) => set("phone", e.target.value)} />
          </FormField>
          <FormField label="Date of birth" htmlFor="f-dob">
            <DatePicker intent="primary" value={parseISO(draft.dateOfBirth)} onChange={(d) => d && set("dateOfBirth", toISO(d))} presets={false} />
          </FormField>
        </FormSection>

        <FormSection title="Employment" description="Role and contract details.">
          <FormField label="Employee ID" required htmlFor="f-id" errorText={errors.id}>
            <Input intent="primary" id="f-id" value={draft.id} disabled={mode === "edit"} isInvalid={!!errors.id} onChange={(e) => set("id", e.target.value)} />
          </FormField>
          <FormField label="Designation" required htmlFor="f-desig" errorText={errors.designation}>
            <Select id="f-desig" value={draft.designation} isInvalid={!!errors.designation} onChange={(e) => set("designation", e.target.value)}>
              <option value="">Select designation</option>
              {designations.map((d) => <option key={d} value={d}>{d}</option>)}
            </Select>
          </FormField>
          <FormField label="Department" required htmlFor="f-dept" errorText={errors.departmentId}>
            <Select id="f-dept" value={draft.departmentId} isInvalid={!!errors.departmentId} onChange={(e) => set("departmentId", e.target.value)}>
              <option value="">Select department</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Joining date" required htmlFor="f-join" errorText={errors.joinDate}>
            <DatePicker intent="primary" value={parseISO(draft.joinDate)} onChange={(d) => d && set("joinDate", toISO(d))} presets={false} isInvalid={!!errors.joinDate} />
          </FormField>
          <FormField label="Employment type" htmlFor="f-type">
            <Select id="f-type" value={draft.employmentType} onChange={(e) => set("employmentType", e.target.value as EmploymentType)}>
              {employmentTypes.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
          </FormField>
          <FormField label="Status" htmlFor="f-status">
            <Select id="f-status" value={draft.status} onChange={(e) => set("status", e.target.value as Employee["status"])}>
              {["Active", "Probation", "On leave", "Inactive"].map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>
          </FormField>
        </FormSection>

        <FormSection title="Organization" description="Reporting line and where they work.">
          <FormField label="Manager" htmlFor="f-manager">
            <Select id="f-manager" value={draft.managerId ?? ""} onChange={(e) => set("managerId", e.target.value || null)}>
              <option value="">No manager</option>
              {managers.map((m) => <option key={m.id} value={m.id}>{fullName(m)}</option>)}
            </Select>
          </FormField>
          <FormField label="Location" htmlFor="f-loc">
            <Select id="f-loc" value={draft.location} onChange={(e) => set("location", e.target.value)}>
              {locations.map((l) => <option key={l} value={l}>{l}</option>)}
            </Select>
          </FormField>
          <FormField label="Work arrangement" htmlFor="f-arr">
            <Select id="f-arr" value={draft.workArrangement} onChange={(e) => set("workArrangement", e.target.value as WorkArrangement)}>
              {workArrangements.map((a) => <option key={a} value={a}>{a}</option>)}
            </Select>
          </FormField>
        </FormSection>

        <FormSection title="Additional" description="Optional profile image and notes." columns={1}>
          <FormField label="Profile image" htmlFor="f-photo" helperText="Placeholder only. Nothing is uploaded.">
            <Input intent="primary" id="f-photo" type="file" accept="image/*" />
          </FormField>
          <FormField label="Notes" htmlFor="f-notes">
            <Textarea intent="primary" id="f-notes" rows={3} value={draft.notes ?? ""} onChange={(e) => set("notes", e.target.value)} />
          </FormField>
        </FormSection>

        <div className="sticky-footer">
          {draftSaved && <span className="save-note" role="status">Draft saved (demo)</span>}
          <Button variant="outline" intent="default" onClick={() => navigate(mode === "edit" && existing ? `/employees/${existing.id}` : employeesListPath())}>Cancel</Button>
          {mode === "new" && <Button variant="outline" intent="tertiary" onClick={() => setDraftSaved(true)}>Save draft</Button>}
          <Button intent="primary" onClick={submit}>{mode === "new" ? "Add employee" : "Save changes"}</Button>
        </div>
      </div>
    </div>
  );
}
