"use client";

import { useMemo, useState } from "react";

type Priority = "low" | "normal" | "urgent";

type Task = {
  id: string;
  title: string;
  owner: string;
  priority: Priority;
  stage: string;
  createdAt: number;
  movedAt: number;
};

const STAGES = ["Backlog", "In Progress", "Review", "Done"] as const;

const PRIORITY_STYLES: Record<Priority, string> = {
  low: "bg-surface2 text-dim border border-line",
  normal: "bg-teal/10 text-teal border border-teal/30",
  urgent: "bg-coral/10 text-coral border border-coral/30",
};

const SEED_TASKS: Task[] = [
  { id: "t1", title: "Audit onboarding funnel drop-off", owner: "MR", priority: "urgent", stage: "In Progress", createdAt: Date.now() - 86400000 * 3, movedAt: Date.now() - 3600000 * 4 },
  { id: "t2", title: "Draft client status report — Week 12", owner: "JT", priority: "normal", stage: "Review", createdAt: Date.now() - 86400000 * 2, movedAt: Date.now() - 3600000 * 20 },
  { id: "t3", title: "Migrate task API to v2 schema", owner: "SK", priority: "normal", stage: "Backlog", createdAt: Date.now() - 86400000 * 5, movedAt: Date.now() - 86400000 * 5 },
  { id: "t4", title: "Fix duplicate webhook deliveries", owner: "MR", priority: "urgent", stage: "Backlog", createdAt: Date.now() - 86400000, movedAt: Date.now() - 86400000 },
  { id: "t5", title: "Write integration tests for OAuth flow", owner: "JT", priority: "low", stage: "Done", createdAt: Date.now() - 86400000 * 6, movedAt: Date.now() - 86400000 * 2 },
  { id: "t6", title: "Review Q3 client contract renewals", owner: "SK", priority: "normal", stage: "Done", createdAt: Date.now() - 86400000 * 7, movedAt: Date.now() - 86400000 * 1 },
];

function initials(name: string) {
  return name.slice(0, 2).toUpperCase();
}

function timeAgo(ts: number) {
  const diff = Date.now() - ts;
  const hrs = Math.floor(diff / 3600000);
  if (hrs < 1) return "just now";
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(SEED_TASKS);
  const [dragId, setDragId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newOwner, setNewOwner] = useState("");
  const [newPriority, setNewPriority] = useState<Priority>("normal");

  const doneLast7 = useMemo(() => {
    const weekAgo = Date.now() - 86400000 * 7;
    return tasks.filter((t) => t.stage === "Done" && t.movedAt >= weekAgo).length;
  }, [tasks]);

  const urgentOpen = useMemo(
    () => tasks.filter((t) => t.priority === "urgent" && t.stage !== "Done").length,
    [tasks]
  );

  const avgAgeDays = useMemo(() => {
    const open = tasks.filter((t) => t.stage !== "Done");
    if (open.length === 0) return 0;
    const total = open.reduce((sum, t) => sum + (Date.now() - t.createdAt), 0);
    return (total / open.length / 86400000).toFixed(1);
  }, [tasks]);

  function moveTask(id: string, stage: string) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, stage, movedAt: Date.now() } : t))
    );
  }

  function addTask() {
    if (!newTitle.trim()) return;
    const task: Task = {
      id: `t${Date.now()}`,
      title: newTitle.trim(),
      owner: (newOwner.trim() || "??").slice(0, 2).toUpperCase(),
      priority: newPriority,
      stage: "Backlog",
      createdAt: Date.now(),
      movedAt: Date.now(),
    };
    setTasks((prev) => [task, ...prev]);
    setNewTitle("");
    setNewOwner("");
    setNewPriority("normal");
  }

  return (
    <main className="min-h-screen bg-base px-6 py-8 md:px-10 md:py-10">
      {/* Header */}
      <header className="mb-8 flex flex-col gap-6 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-1 font-mono text-xs uppercase tracking-[0.2em] text-teal">
            Operations · Client Delivery
          </p>
          <h1 className="font-display text-3xl font-semibold text-ink md:text-4xl">
            Flowcast
          </h1>
          <p className="mt-1 text-sm text-dim">
            A single board for what the team owns right now.
          </p>
        </div>

        {/* Signature element: live throughput strip */}
        <div className="flex gap-4 md:gap-6">
          <Stat label="Closed / 7d" value={doneLast7} accent="teal" />
          <Stat label="Urgent open" value={urgentOpen} accent="coral" />
          <Stat label="Avg. age (open)" value={`${avgAgeDays}d`} accent="amber" />
        </div>
      </header>

      {/* Add task */}
      <section className="mb-8 flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 md:flex-row md:items-center">
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTask()}
          placeholder="New task — what needs to happen?"
          className="flex-1 rounded-md border border-line bg-surface2 px-3 py-2 text-sm text-ink placeholder:text-dim focus:border-teal focus:outline-none"
        />
        <input
          value={newOwner}
          onChange={(e) => setNewOwner(e.target.value)}
          placeholder="Owner initials"
          maxLength={3}
          className="w-full rounded-md border border-line bg-surface2 px-3 py-2 text-sm text-ink placeholder:text-dim focus:border-teal focus:outline-none md:w-32"
        />
        <select
          value={newPriority}
          onChange={(e) => setNewPriority(e.target.value as Priority)}
          className="rounded-md border border-line bg-surface2 px-3 py-2 text-sm text-ink focus:border-teal focus:outline-none"
        >
          <option value="low">Low</option>
          <option value="normal">Normal</option>
          <option value="urgent">Urgent</option>
        </select>
        <button
          onClick={addTask}
          className="rounded-md bg-teal px-4 py-2 text-sm font-medium text-base transition hover:brightness-110"
        >
          Add to backlog
        </button>
      </section>

      {/* Board */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STAGES.map((stage) => {
          const stageTasks = tasks.filter((t) => t.stage === stage);
          return (
            <div
              key={stage}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => dragId && moveTask(dragId, stage)}
              className="flex flex-col rounded-lg border border-line bg-surface/60 p-3"
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <h2 className="font-display text-sm font-semibold text-ink">
                  {stage}
                </h2>
                <span className="font-mono text-xs text-dim">
                  {stageTasks.length}
                </span>
              </div>

              <div className="flex flex-1 flex-col gap-2">
                {stageTasks.length === 0 && (
                  <p className="rounded-md border border-dashed border-line px-3 py-6 text-center text-xs text-dim">
                    Nothing here — drag a card over.
                  </p>
                )}
                {stageTasks.map((task) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={() => setDragId(task.id)}
                    onDragEnd={() => setDragId(null)}
                    className="cursor-grab rounded-md border border-line bg-surface2 p-3 transition hover:border-teal/50 active:cursor-grabbing"
                  >
                    <p className="mb-2 text-sm leading-snug text-ink">
                      {task.title}
                    </p>
                    <div className="flex items-center justify-between">
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide ${PRIORITY_STYLES[task.priority]}`}
                      >
                        {task.priority}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-dim">
                          {timeAgo(task.movedAt)}
                        </span>
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-line font-mono text-[10px] text-ink">
                          {initials(task.owner)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      <footer className="mt-10 border-t border-line pt-4 text-center text-xs text-dim">
        Built as a demo — state resets on refresh, no backend required.
      </footer>
    </main>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent: "teal" | "amber" | "coral";
}) {
  const color =
    accent === "teal" ? "text-teal" : accent === "amber" ? "text-amber" : "text-coral";
  return (
    <div className="min-w-[92px]">
      <p className={`font-mono text-2xl font-semibold ${color}`}>{value}</p>
      <p className="font-mono text-[10px] uppercase tracking-wide text-dim">
        {label}
      </p>
    </div>
  );
}
