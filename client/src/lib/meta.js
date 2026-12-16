import { Briefcase, Code2, FolderKanban, ShieldAlert, Sparkles, Users } from "lucide-react";

export const MODE_META = {
  hr: {
    label: "HR Interview",
    icon: Users,
    tone: "cyan",
    desc: "Behavioural, communication and culture-fit questions.",
  },
  technical: {
    label: "Technical Interview",
    icon: Code2,
    tone: "violet",
    desc: "Skill and concept questions from your resume or a chosen topic.",
  },
  managerial: {
    label: "Managerial Interview",
    icon: Briefcase,
    tone: "amber",
    desc: "Ownership, leadership, conflict and prioritisation scenarios.",
  },
  project: {
    label: "Project Deep-Dive",
    icon: FolderKanban,
    tone: "green",
    desc: "Escalating questions on the architecture and trade-offs of your project.",
  },
  stress: {
    label: "Stress Mode",
    icon: ShieldAlert,
    tone: "rose",
    desc: "Rapid-fire questions, strict timers and auto-escalating difficulty.",
  },
  challenge: {
    label: "Daily Challenge",
    icon: Sparkles,
    tone: "cyan",
    desc: "5 personalised questions picked for you today.",
  },
};

export const modeMeta = (mode) =>
  MODE_META[mode] || { label: mode, icon: Sparkles, tone: "slate", desc: "" };

export const DIFF_TONE = { Easy: "green", Medium: "amber", Hard: "rose", Auto: "violet", Mixed: "cyan" };

export const MODE_OPTIONS = ["hr", "technical", "managerial", "project", "stress"];

export const TECH_TOPICS = ["Python", "JavaScript & React", "DSA", "DBMS & SQL", "OS & Networks", "OOP", "Web & REST APIs"];
