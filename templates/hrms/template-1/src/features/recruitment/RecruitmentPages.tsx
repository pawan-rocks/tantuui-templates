import { useMemo, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { Pill, Stepper, Text } from "@tantuui/react";
import { Select } from "../../components/common/Select";
import { PageHeader } from "../../components/common/PageHeader";
import { RouteTabs } from "../../components/common/Tabs";
import { FilterSelect, FilterToolbar, SearchField } from "../../components/common/FilterToolbar";
import { StatusBadge } from "../../components/common/StatusBadge";
import { EmployeeAvatar } from "../../components/common/People";
import { DetailDrawer } from "../../components/common/Overlays";
import { KeyValues } from "../../components/common/Forms";
import { DataTable, type DataColumn } from "../../components/data-display/DataTable";
import { EventCalendar, type TuiCalendarEvent } from "../../components/data-display/EventCalendar";
import { candidateStages, jobs } from "../../data/data";
import { useDemoData } from "../../app/providers/DemoData";
import { useMockLoading } from "../../lib/hooks";
import { formatDate } from "../../lib/format";
import type { Candidate, CandidateStage, Interview, Job } from "../../types";

export function RecruitmentLayout() {
  return (
    <div className="tui-flex tui-flex-col tui-gap-5 tui-w-full">
      <PageHeader title="Recruitment" description="Open roles, candidates and interviews." />
      <RouteTabs
        label="Recruitment sections"
        items={[
          { to: "/recruitment/jobs", label: "Jobs" },
          { to: "/recruitment/candidates", label: "Candidates" },
          { to: "/recruitment/interviews", label: "Interviews" },
        ]}
      />
      <Outlet />
    </div>
  );
}

export const RecruitmentIndex = () => <Navigate to="/recruitment/jobs" replace />;

type JobRow = Job & { department: string; stageCount: number };

export function JobsPage() {
  const { getDepartment, candidates } = useDemoData();
  const loading = useMockLoading(350);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const rows: JobRow[] = jobs
    .filter((j) => !status || j.status === status)
    .filter((j) => !q.trim() || `${j.title} ${j.location}`.toLowerCase().includes(q.trim().toLowerCase()))
    .map((j) => ({ ...j, department: getDepartment(j.departmentId)?.name ?? "-", stageCount: candidates.filter((c) => c.jobId === j.id).length }));
  const cols: DataColumn<JobRow>[] = [
    { key: "title", title: "Job", dataIndex: "title", sorter: true },
    { key: "department", title: "Department", dataIndex: "department", sorter: true },
    { key: "location", title: "Location", dataIndex: "location" },
    { key: "type", title: "Type", dataIndex: "type" },
    { key: "applicants", title: "Applicants", dataIndex: "applicants", sorter: true },
    { key: "postedOn", title: "Posted", dataIndex: "postedOn", sorter: true, render: (v: string) => formatDate(v) },
    { key: "status", title: "Status", dataIndex: "status", render: (v: string) => <StatusBadge status={v} /> },
  ];
  return (
    <section className="card">
      <FilterToolbar>
        <SearchField value={q} onChange={setQ} placeholder="Search jobs" />
        <FilterSelect label="Status" allLabel="All statuses" value={status} onChange={setStatus} options={["Open", "Draft", "On hold", "Closed"].map((s) => ({ value: s, label: s }))} />
      </FilterToolbar>
      <DataTable<JobRow> columns={cols} rows={rows} rowKey="id" loading={loading} noun="jobs" emptyTitle="No jobs found" />
    </section>
  );
}

export function CandidatesPage() {
  const { candidates, moveCandidate } = useDemoData();
  const [q, setQ] = useState("");
  const [jobId, setJobId] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const loading = useMockLoading(300);
  const jobTitle = (id: string) => jobs.find((j) => j.id === id)?.title ?? id;

  const filtered = candidates
    .filter((c) => !jobId || c.jobId === jobId)
    .filter((c) => !q.trim() || c.name.toLowerCase().includes(q.trim().toLowerCase()));
  const selected = candidates.find((c) => c.id === selectedId) ?? null;

  const stageSelect = (c: Candidate, size: "xs" | "md" = "xs") => (
    <Select
      size={size}
      variant="soft"
      aria-label={`Move ${c.name} to stage`}
      value={c.stage}
      onChange={(e) => moveCandidate(c.id, e.target.value as CandidateStage)}
    >
      {candidateStages.map((s) => <option key={s} value={s}>{s === c.stage ? `Stage: ${s}` : `Move to ${s}`}</option>)}
    </Select>
  );

  return (
    <section className="card">
      <FilterToolbar>
        <SearchField value={q} onChange={setQ} placeholder="Search candidates" />
        <FilterSelect label="Job" allLabel="All jobs" value={jobId} onChange={setJobId} options={jobs.map((j) => ({ value: j.id, label: j.title }))} />
      </FilterToolbar>
      <div className="tui-p-5">
        {loading ? <Text as="p" color="secondary">Loading pipeline…</Text> : (
          <div className="board">
            {candidateStages.map((stage) => {
              const list = filtered.filter((c) => c.stage === stage);
              return (
                <div key={stage} className="board__col" role="group" aria-label={`${stage}, ${list.length} candidates`}>
                  <div className="board__head"><h3 className="board__title">{stage}</h3><Pill label={String(list.length)} variant="subtle" intent="primary" size="lg" aria-hidden="true" /></div>
                  {list.length === 0 && <Text as="p" size="xs" color="secondary">No candidates</Text>}
                  {list.map((c) => (
                    <div key={c.id} className="cand-card">
                      <button type="button" className="link-btn" onClick={() => setSelectedId(c.id)}>
                        <div className="person"><EmployeeAvatar name={c.name} size="sm" /><div className="person__text"><span className="person__name">{c.name}</span><span className="person__sub">{jobTitle(c.jobId)}</span></div></div>
                      </button>
                      {stageSelect(c)}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <DetailDrawer isOpen={!!selected} onClose={() => setSelectedId(null)} title={selected?.name ?? ""} subtitle={selected ? jobTitle(selected.jobId) : undefined}>
        {selected && (
          <>
            <KeyValues items={[
              { label: "Email", value: selected.email },
              { label: "Stage", value: <StatusBadge status={selected.stage} /> },
              { label: "Source", value: selected.source },
              { label: "Applied", value: formatDate(selected.appliedOn) },
              { label: "Notes", value: selected.notes || "No notes" },
            ]} />
            <div className="tui-flex tui-flex-col tui-gap-2"><div className="drawer-section__title">Progress</div><Stepper size="sm" intent="primary" showStepLabel={false} steps={candidateStages.map((st) => ({ label: st }))} activeStep={candidateStages.indexOf(selected.stage)} onStepChange={(i) => moveCandidate(selected.id, candidateStages[i])} /></div>
            <div className="tui-flex tui-flex-col tui-gap-2"><div className="drawer-section__title">Change stage</div>{stageSelect(selected, "md")}</div>
            <div className="tui-flex tui-flex-col tui-gap-2">
              <div className="drawer-section__title">Activity</div>
              <div className="timeline">
                {selected.activity.map((a, i) => (<div key={i} className="timeline__item"><span>{a.text}</span><Text as="span" size="xs" color="secondary">{formatDate(a.at)}</Text></div>))}
              </div>
            </div>
          </>
        )}
      </DetailDrawer>
    </section>
  );
}

const addHour = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h >= 23 ? "23:59" : `${String(h + 1).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};
const MODES: Interview["mode"][] = ["Video", "Onsite", "Phone"];
type InterviewRow = Interview & { candidate: string; job: string; interviewer: string };

export function InterviewsPage() {
  const { interviews, candidates, nameOf, updateInterview, removeInterview } = useDemoData();

  const rows: InterviewRow[] = useMemo(
    () =>
      interviews.map((i) => ({
        ...i,
        candidate: candidates.find((c) => c.id === i.candidateId)?.name ?? i.candidateId,
        job: jobs.find((j) => j.id === i.jobId)?.title ?? i.jobId,
        interviewer: nameOf(i.interviewerId),
      })).sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)),
    [interviews, candidates, nameOf],
  );
  const events = useMemo<TuiCalendarEvent[]>(
    () => rows.map((r) => ({ id: r.id, title: `${r.candidate} (${r.job})`, type: "interview", start: `${r.date}T${r.time}`, end: `${r.date}T${addHour(r.time)}`, location: r.mode, description: `Interviewer: ${r.interviewer}\nStatus: ${r.status}` })),
    [rows],
  );
  return (
    <section className="card">
      {/* New interviews need a candidate and a job, so they are scheduled from the pipeline, not here. */}
      <EventCalendar
        events={events}
        eventTypes={{ interview: { label: "Interview", color: "info" } }}
        views={["month", "week", "agenda"]}
        creatable={false}
        onEventUpdate={(e) => {
          const prev = interviews.find((i) => i.id === e.id);
          if (!prev) return;
          const mode = MODES.find((m) => m === e.location?.trim()) ?? prev.mode;
          updateInterview({ ...prev, date: e.start.slice(0, 10), time: e.allDay ? prev.time : e.start.slice(11, 16) || prev.time, mode });
        }}
        onEventDelete={(e) => removeInterview(e.id)}
      />
    </section>
  );
}
