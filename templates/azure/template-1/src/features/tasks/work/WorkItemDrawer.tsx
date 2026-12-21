"use client";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { Button, DatePicker, Dropdown, FormField, Input, Text, Textarea } from "@/shared/ui";
import { ResponsiveDrawer } from "@/shared/components/ResponsiveDrawer";
import { addDays, fromIso, toIso } from "@/shared/utils/day";
import { Icon } from "@/shared/components/Icon";
import { useWorkItems } from "./WorkItemsContext";
import { WorkItemSummary } from "./WorkItemSummary";
import { detailsHref } from "./board";
import {
  activityOptions, areaOptions, assigneeOptions, detailsLabel, isParentType, iterationOptions, priorityOptions,
  severityOptions, showSeverity, sprintOf, workItemTypeOptions, workItemTypes, workStatusOptions,
  type WorkItem, type WorkItemType, type WorkStatus,
} from "./data";

const FORM_ID = "add-work-item-form";

/**
 * The one Add / Edit task form, used by the Board and the Calendar, laid out like Azure DevOps'
 * New Work Item. A right drawer on desktop, a bottom sheet on phones.
 */
export function WorkItemDrawer() {
  const { drawer, byId, closeDrawer, openEdit } = useWorkItems();
  const current = drawer && drawer.mode !== "create" ? byId(drawer.id) : undefined;
  const viewing = drawer?.mode === "view" ? current : undefined;
  const editing = drawer?.mode === "edit" ? current : undefined;
  const open = drawer !== null && (drawer.mode === "create" || !!current);
  const t = current ? workItemTypes[current.type] : undefined;
  return (
    <ResponsiveDrawer
      isOpen={open}
      onClose={closeDrawer}
      title={viewing ? viewing.title : editing ? `Edit ${editing.id}` : "New work item"}
      subtitle={viewing ? `${viewing.id} · ${t?.label}` : editing ? editing.title : "Shown on the calendar by its creation date"}
      width="720px"
      footer={
        viewing ? (
          <>
            <span className="tui-mr-auto">
              <Link href={detailsHref(viewing.id)} onClick={closeDrawer} className="tui-text-sm tui-text-indigo-700">Open full page</Link>
            </span>
            <Button variant="outline" size="md" onClick={closeDrawer}>Close</Button>
            <Button intent="indigo" size="md" leadingIcon={<Icon name="edit" />} onClick={() => openEdit(viewing.id)}>Edit</Button>
          </>
        ) : (
          <>
            <Button variant="outline" size="md" onClick={closeDrawer}>Cancel</Button>
            <Button intent="indigo" size="md" type="submit" form={FORM_ID}>{editing ? "Save" : "Create"}</Button>
          </>
        )
      }
    >
      {/* Keyed so each open starts from the right values */}
      {open && viewing && <WorkItemSummary item={viewing} />}
      {open && drawer.mode === "create" && <Form key={`new-${drawer.created}-${drawer.status ?? ""}`} created={drawer.created} presetStatus={drawer.status} />}
      {open && editing && <Form key={editing.id} created={editing.created} item={editing} />}
    </ResponsiveDrawer>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="tui-flex tui-flex-col tui-gap-3 tui-m-0 tui-p-0 tui-border-0 tui-min-w-0">
      <legend className="tui-p-0 tui-mb-1"><Text as="span" size="xs" weight="semibold" color="secondary" className="tui-uppercase">{title}</Text></legend>
      {children}
    </fieldset>
  );
}
const grid = "tui-grid tui-grid-cols-1 sm:tui-grid-cols-2 tui-gap-3";

/** "" -> 0; invalid -> NaN */
const hoursOf = (v: string) => (v.trim() === "" ? 0 : Number(v));

const num = (n: number | undefined) => (n ? String(n) : "");

function Form({ created: initial, item, presetStatus }: { created: string; item?: WorkItem; presetStatus?: WorkStatus }) {
  const { items, addItem, updateItem, closeDrawer } = useWorkItems();
  const [title, setTitle] = useState(item?.title ?? "");
  const [type, setType] = useState<WorkItemType>(item?.type ?? "task");
  const [status, setStatus] = useState<WorkStatus>(item?.status ?? presetStatus ?? "todo");
  const [assignee, setAssignee] = useState(item?.assignee ?? assigneeOptions[0].value);
  const [created, setCreated] = useState<Date | null>(fromIso(initial));
  const [completed, setCompleted] = useState<Date | null>(fromIso(item?.completed ?? initial));
  const [area, setArea] = useState(item?.area ?? areaOptions[0].value);
  const [iteration, setIteration] = useState(item?.iteration ?? sprintOf(initial));
  const [priority, setPriority] = useState(String(item?.priority ?? 2));
  const [severity, setSeverity] = useState(item?.severity ?? "3 - Medium");
  const [activity, setActivity] = useState(item?.activity ?? activityOptions[0].value);
  const [original, setOriginal] = useState(num(item?.originalEstimate));
  const [remaining, setRemaining] = useState(num(item?.remaining));
  const [hours, setHours] = useState(num(item?.hours));
  const [start, setStart] = useState<Date | null>(item?.start ? fromIso(item.start) : null);
  const [target, setTarget] = useState<Date | null>(item?.target ? fromIso(item.target) : null);
  const [description, setDescription] = useState(item?.description ?? "");
  const [details, setDetails] = useState(item?.details ?? "");
  const [tags, setTags] = useState(item?.tags.join(", ") ?? "");
  const [parentId, setParentId] = useState(item?.parentId ?? "none");
  const [submitted, setSubmitted] = useState(false);

  const isDone = status === "done";
  const parents = useMemo(
    () => [{ value: "none", label: "No parent" }, ...items.filter((i) => isParentType(i.type) && i.id !== item?.id).slice(0, 60).map((i) => ({ value: i.id, label: `${i.id} · ${i.title}` }))],
    [items, item?.id],
  );
  const iterations = useMemo(() => iterationOptions(initial), [initial]);
  const known = iterations.some((o) => o.value === iteration);
  const nums = { original: hoursOf(original), remaining: hoursOf(remaining), hours: hoursOf(hours) };
  const badNum = (n: number) => !Number.isFinite(n) || n < 0 || n > 1000;
  const errors = {
    title: !title.trim() ? "Enter a title" : undefined,
    created: !created ? "Pick the creation date" : undefined,
    completed: isDone ? (!completed ? "Pick the completed day" : created && completed < created ? "Must be on or after the creation date" : undefined) : undefined,
    original: badNum(nums.original) ? "0 to 1000" : undefined,
    remaining: badNum(nums.remaining) ? "0 to 1000" : undefined,
    hours: badNum(nums.hours) ? "0 to 1000" : undefined,
    target: start && target && target < start ? "Must be on or after the start date" : undefined,
  };
  const shown = (k: keyof typeof errors) => (submitted ? errors[k] : undefined);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.values(errors).some(Boolean) || !created) return;
    const fields = {
      title: title.trim(), type, status, assignee,
      created: toIso(created),
      completed: isDone && completed ? toIso(completed) : undefined,
      hours: nums.hours, priority: Number(priority),
      severity: showSeverity(type) ? severity : undefined,
      activity, area, iteration,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      originalEstimate: nums.original,
      remaining: isDone ? 0 : nums.remaining,
      start: start ? toIso(start) : undefined,
      target: target ? toIso(target) : undefined,
      parentId: parentId === "none" ? undefined : parentId,
      description: description.trim() || undefined,
      details: details.trim() || undefined,
    };
    if (item) updateItem(item.id, fields);
    else addItem(fields);
    closeDrawer();
  };

  return (
    <form id={FORM_ID} onSubmit={submit} noValidate className="tui-flex tui-flex-col tui-gap-5">
      <FormField label="Title" required htmlFor="wi-title" errorText={shown("title")}>
        <Input id="wi-title" size="lg" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={`Enter ${workItemTypes[type].label.toLowerCase()} title`} isInvalid={!!shown("title")} autoFocus />
      </FormField>

      <Section title="Details">
        <div className={grid}>
          <FormField label="Work item type">
            <Dropdown aria-label="Work item type" value={type} options={workItemTypeOptions} onChange={(v) => v && setType(v as WorkItemType)} />
          </FormField>
          <FormField label="State">
            <Dropdown aria-label="State" value={status} options={workStatusOptions} onChange={(v) => v && setStatus(v as WorkStatus)} />
          </FormField>
          <FormField label="Assigned to">
            <Dropdown aria-label="Assigned to" value={assignee} options={assigneeOptions} onChange={(v) => v && setAssignee(v)} />
          </FormField>
          <FormField label="Area">
            <Dropdown aria-label="Area" value={area} options={areaOptions} onChange={(v) => v && setArea(v)} />
          </FormField>
          <FormField label="Iteration">
            <Dropdown aria-label="Iteration" value={iteration} options={known ? iterations : [{ value: iteration, label: iteration }, ...iterations]} onChange={(v) => v && setIteration(v)} />
          </FormField>
          <FormField label="Created on" required errorText={shown("created")}>
            <DatePicker value={created} onChange={(d) => { setCreated(d); if (d && !item) setIteration(sprintOf(toIso(d))); }} isInvalid={!!shown("created")} />
          </FormField>
          {isDone && (
            <FormField label="Completed on" required errorText={shown("completed")}>
              <DatePicker value={completed} minDate={created ?? undefined} onChange={setCompleted} isInvalid={!!shown("completed")} />
            </FormField>
          )}
        </div>
      </Section>

      <Section title="Planning">
        <div className={grid}>
          <FormField label="Priority">
            <Dropdown aria-label="Priority" value={priority} options={priorityOptions} onChange={(v) => v && setPriority(v)} />
          </FormField>
          {showSeverity(type) ? (
            <FormField label="Severity">
              <Dropdown aria-label="Severity" value={severity} options={severityOptions} onChange={(v) => v && setSeverity(v)} />
            </FormField>
          ) : (
            <FormField label="Activity">
              <Dropdown aria-label="Activity" value={activity} options={activityOptions} onChange={(v) => v && setActivity(v)} />
            </FormField>
          )}
          <FormField label="Original estimate (h)" htmlFor="wi-orig" errorText={shown("original")}>
            <Input id="wi-orig" type="number" min={0} max={1000} step={0.5} value={original} onChange={(e) => setOriginal(e.target.value)} placeholder="0" isInvalid={!!shown("original")} />
          </FormField>
          <FormField label="Remaining work (h)" htmlFor="wi-rem" errorText={shown("remaining")}>
            <Input id="wi-rem" type="number" min={0} max={1000} step={0.5} value={remaining} onChange={(e) => setRemaining(e.target.value)} placeholder="0" isInvalid={!!shown("remaining")} />
          </FormField>
          <FormField label="Completed work (h)" htmlFor="wi-done" errorText={shown("hours")}>
            <Input id="wi-done" type="number" min={0} max={1000} step={0.5} value={hours} onChange={(e) => setHours(e.target.value)} placeholder="0" isInvalid={!!shown("hours")} />
          </FormField>
          <span aria-hidden="true" className="tui-hidden sm:tui-block" />
          <FormField label="Start date">
            <DatePicker value={start} onChange={(d) => { setStart(d); if (d && !target) setTarget(fromIso(addDays(toIso(d), 7))); }} />
          </FormField>
          <FormField label="Target date" errorText={shown("target")}>
            <DatePicker value={target} minDate={start ?? undefined} onChange={setTarget} isInvalid={!!shown("target")} />
          </FormField>
        </div>
      </Section>

      <Section title="Description">
        <FormField label="Description" htmlFor="wi-desc">
          <Textarea id="wi-desc" rows={4} maxLength={4000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Click to add a description" />
        </FormField>
        <FormField label={detailsLabel(type)} htmlFor="wi-details">
          <Textarea id="wi-details" rows={4} maxLength={4000} value={details} onChange={(e) => setDetails(e.target.value)} placeholder={showSeverity(type) ? "1. Open the page…\n2. Click…\nExpected / actual" : "Given… When… Then…"} />
        </FormField>
      </Section>

      <Section title="Related">
        <div className={grid}>
          <FormField label="Parent">
            <Dropdown aria-label="Parent" value={parentId} options={parents} onChange={(v) => v && setParentId(v)} />
          </FormField>
          <FormField label="Tags" htmlFor="wi-tags" helperText="Separate with commas">
            <Input id="wi-tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="ui, customer" />
          </FormField>
        </div>
      </Section>
    </form>
  );
}
