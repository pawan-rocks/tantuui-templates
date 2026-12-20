"use client";
import { Suspense, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, Pill, Tag, Text, Textarea } from "@/shared/ui";
import { Icon } from "@/shared/components/Icon";
import { Avatar } from "@/shared/components/Avatar";
import { Header } from "@/shared/layout/Header";
import { formatDayLong } from "@/shared/utils/day";
import { detailsHref } from "./board";
import { assigneeName, daysToComplete, detailsLabel, priorityOptions, workItemTypes, workStatuses, type WorkItem } from "./data";
import { usePersistedReady } from "./store";
import { CURRENT_USER, useWorkItems } from "./WorkItemsContext";

const card = "tui-bg-white tui-rounded-xl tui-border-1 tui-border-coal-200 tui-p-4 md:tui-p-5";
const stamp = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(iso));

/** A task's own page: fields, description, related items and comments. `?id=WI-1001` */
export function TaskDetailsPage() {
  return (
    <Suspense fallback={null}>
      <Details />
    </Suspense>
  );
}

function Details() {
  const id = useSearchParams().get("id");
  const { byId, openEdit } = useWorkItems();
  const ready = usePersistedReady();
  const router = useRouter();
  const item = id ? byId(id) : undefined;
  const back = () => (window.history.length > 1 ? router.back() : router.push("/tasks/"));

  if (!ready) return <Header title="Task" subtitle="Loading…" />;
  if (!item) {
    return (
      <>
        <Header title="Task not found" subtitle={id ? `There is no task ${id}` : "No task id in the address"} />
        <main className="tui-p-4 md:tui-px-6">
          <div className={`${card} tui-flex tui-flex-col tui-items-start tui-gap-3`}>
            <Text as="p" size="sm">This task may have been removed, or the link is wrong.</Text>
            <Link href="/tasks/" className="tui-text-indigo-700">Back to tasks</Link>
          </div>
        </main>
      </>
    );
  }

  const t = workItemTypes[item.type];
  return (
    <>
      <Header
        title={item.title}
        subtitle={`${item.id} · ${t.label}`}
        searchPlaceholder="Search tasks"
        actions={
          <>
            <Button variant="outline" size="md" leadingIcon={<Icon name="arrow_back" />} onClick={back}>Back</Button>
            <Button intent="indigo" size="md" leadingIcon={<Icon name="edit" />} aria-haspopup="dialog" onClick={() => openEdit(item.id)}>Edit</Button>
          </>
        }
      />
      <main className="tui-flex tui-flex-col xl:tui-flex-row tui-gap-4 tui-p-4 md:tui-px-6 tui-items-start">
        <div className="tui-flex tui-flex-col tui-gap-4 tui-min-w-0 tui-w-full xl:tui-flex-1">
          <article className={`${card} tui-flex tui-flex-col tui-gap-4`} aria-label="Task">
            <div className="tui-flex tui-flex-wrap tui-items-center tui-gap-2">
              <span className="tui-inline-flex tui-items-center tui-gap-1" style={{ color: t.color }}>
                <Icon name={t.icon} size="md" />
                <Text as="span" size="sm" weight="semibold">{t.label}</Text>
              </span>
              <Pill size="sm" variant="subtle" intent={workStatuses[item.status].intent} label={workStatuses[item.status].label} />
              <Pill size="sm" variant="outlined" intent="secondary" label={`Priority ${item.priority}`} />
              {item.severity && <Pill size="sm" variant="outlined" intent="danger" label={`Severity ${item.severity}`} />}
            </div>
            <Block title="Description">{item.description ?? <Muted>No description.</Muted>}</Block>
            <Block title={detailsLabel(item.type)}>{item.details ?? <Muted>Nothing added.</Muted>}</Block>
            {item.tags.length > 0 && (
              <Block title="Tags">
                <span className="tui-flex tui-flex-wrap tui-gap-2">{item.tags.map((tag) => <Tag key={tag} label={tag} intent="secondary" size="sm" />)}</span>
              </Block>
            )}
            <Related item={item} />
          </article>
          <Comments id={item.id} />
        </div>

        <aside aria-label="Fields" className={`${card} tui-flex tui-flex-col tui-gap-3 tui-w-full xl:tui-w-80 tui-shrink-0`}>
          <Text as="h2" size="md" weight="semibold">Details</Text>
          <dl className="tui-grid tui-gap-x-4 tui-gap-y-3 tui-m-0" style={{ gridTemplateColumns: "auto minmax(0, 1fr)" }}>
            <Field label="Assigned to"><span className="tui-inline-flex tui-items-center tui-gap-2"><Avatar initials={item.assignee} label={assigneeName(item.assignee)} />{assigneeName(item.assignee)}</span></Field>
            <Field label="State">{workStatuses[item.status].label}</Field>
            <Field label="Priority">{priorityOptions.find((p) => p.value === String(item.priority))?.label}</Field>
            {item.severity && <Field label="Severity">{item.severity}</Field>}
            <Field label="Activity">{item.activity ?? "—"}</Field>
            <Field label="Area">{item.area}</Field>
            <Field label="Iteration">{item.iteration}</Field>
            <Field label="Created">{formatDayLong(item.created)}</Field>
            <Field label="Start">{item.start ? formatDayLong(item.start) : "—"}</Field>
            <Field label="Target">{item.target ? formatDayLong(item.target) : "—"}</Field>
            <Field label="Completed">{item.completed ? formatDayLong(item.completed) : "—"}</Field>
            <Field label="Days to complete">{daysToComplete(item) ?? "—"}</Field>
            <Field label="Original estimate">{item.originalEstimate} h</Field>
            <Field label="Remaining">{item.remaining} h</Field>
            <Field label="Completed work">{item.hours} h</Field>
          </dl>
        </aside>
      </main>
    </>
  );
}

const Muted = ({ children }: { children: ReactNode }) => <Text as="span" size="sm" color="secondary">{children}</Text>;

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="tui-flex tui-flex-col tui-gap-1">
      <Text as="h3" size="xs" weight="semibold" color="secondary" className="tui-uppercase">{title}</Text>
      <Text as="div" size="sm" className="tui-whitespace-pre-wrap tui-break-words">{children}</Text>
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt><Text as="span" size="xs" color="secondary">{label}</Text></dt>
      <dd className="tui-m-0 tui-min-w-0"><Text as="span" size="sm">{children}</Text></dd>
    </>
  );
}

/** Parent and child items, each linking to its own page. */
function Related({ item }: { item: WorkItem }) {
  const { items, byId } = useWorkItems();
  const parent = item.parentId ? byId(item.parentId) : undefined;
  const children = items.filter((i) => i.parentId === item.id);
  if (!parent && !children.length) return null;
  const link = (i: WorkItem) => (
    <li key={i.id}>
      <Link href={detailsHref(i.id)} className="tui-text-indigo-700">{i.id}</Link> <Text as="span" size="sm">{i.title}</Text>
    </li>
  );
  return (
    <Block title="Related work">
      <ul className="tui-m-0 tui-pl-4">
        {parent && <li><Text as="span" size="xs" color="secondary">Parent: </Text><Link href={detailsHref(parent.id)} className="tui-text-indigo-700">{parent.id}</Link> {parent.title}</li>}
        {children.map(link)}
      </ul>
    </Block>
  );
}

function Comments({ id }: { id: string }) {
  const { commentsOf, addComment } = useWorkItems();
  const comments = commentsOf(id);
  const [text, setText] = useState("");
  const [notice, setNotice] = useState("");
  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!text.trim()) return;
    addComment(id, text.trim());
    setText("");
    setNotice("Comment added");
  };
  return (
    <section aria-label="Comments" className={`${card} tui-flex tui-flex-col tui-gap-4`}>
      <Text as="h2" size="md" weight="semibold">Comments ({comments.length})</Text>
      {comments.length === 0 ? (
        <Text as="p" size="sm" color="secondary">No comments yet. Start the discussion below.</Text>
      ) : (
        <ul className="tui-flex tui-flex-col tui-gap-4 tui-m-0 tui-p-0 tui-list-none">
          {comments.map((c) => (
            <li key={c.id} className="tui-flex tui-gap-3">
              <Avatar initials={c.initials} label={c.author} size="md" />
              <div className="tui-min-w-0">
                <div className="tui-flex tui-flex-wrap tui-items-baseline tui-gap-2">
                  <Text as="span" size="sm" weight="semibold">{c.author}</Text>
                  <time dateTime={c.at}><Text as="span" size="2xs" color="secondary">{stamp(c.at)}</Text></time>
                </div>
                <Text as="p" size="sm" className="tui-m-0 tui-whitespace-pre-wrap tui-break-words">{c.text}</Text>
              </div>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={submit} className="tui-flex tui-gap-3 tui-items-start">
        <Avatar initials={CURRENT_USER.initials} label={CURRENT_USER.name} size="md" />
        <div className="tui-flex-1 tui-min-w-0 tui-flex tui-flex-col tui-gap-2">
          <Textarea
            aria-label="Add a comment"
            rows={3}
            maxLength={2000}
            value={text}
            onChange={(e) => { setText(e.target.value); setNotice(""); }}
            onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit(); }}
            placeholder="Add a comment (Ctrl or Cmd + Enter to send)"
          />
          <div className="tui-flex tui-justify-end">
            <Button intent="indigo" size="md" type="submit" disabled={!text.trim()}>Comment</Button>
          </div>
        </div>
      </form>
      <p className="tui-sr-only" aria-live="polite">{notice}</p>
    </section>
  );
}
