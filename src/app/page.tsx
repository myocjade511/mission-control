"use client";

import { useState, useEffect } from "react";
import {
  Activity,
  Bot,
  BarChart3,
  Settings,
  Bell,
  Users,
  Zap,
  Globe,
  TrendingUp,
  DollarSign,
  Cpu,
  Shield,
  Layers,
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────

type Agent = {
  id: string;
  name: string;
  role: string;
  status: "active" | "idle" | "error";
  avatar: string; // pixel emoji
  tasksCompleted: number;
  uptime: string;
};

type Stat = {
  label: string;
  value: string;
  change: string;
  icon: React.ReactNode;
  positive: boolean;
};

type ActivityItem = {
  id: string;
  agent: string;
  action: string;
  time: string;
  status: "success" | "pending" | "error";
};

// ─── Pixel Icon Component ────────────────────────────────────────────────

function PixelIcon({ char, label }: { char: string; label: string }) {
  return (
    <div
      className="flex items-center justify-center w-8 h-8 rounded"
      style={{
        background: "linear-gradient(135deg, var(--primary), var(--accent))",
        imageRendering: "pixelated",
      }}
      title={label}
    >
      <span
        className="text-white text-xs pixel-text leading-none"
        style={{ fontSize: "10px" }}
      >
        {char}
      </span>
    </div>
  );
}

// ─── Pixel Progress Bar ───────────────────────────────────────────────────

function PixelProgressBar({ value, max = 100, label }: { value: number; max?: number; label?: string }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="space-y-1">
      {label && (
        <div className="flex justify-between text-xs">
          <span className="text-[var(--text-secondary)]">{label}</span>
          <span className="font-mono text-[var(--text-primary)]" style={{ fontFamily: "var(--font-mono)" }}>
            {value}/{max}
          </span>
        </div>
      )}
      <div className="pixel-progress w-full" style={{ background: "#E2E8F0" }}>
        <div className="pixel-progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// ─── Agent Avatar (pixel art style) ───────────────────────────────────────

function AgentAvatar({ emoji, status }: { emoji: string; status: Agent["status"] }) {
  const statusColors = {
    active: "var(--success)",
    idle: "var(--warning)",
    error: "var(--danger)",
  };
  return (
    <div className="relative">
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
        style={{
          background: "linear-gradient(135deg, #F3E8FF, #E9D5FF)",
          imageRendering: "pixelated",
          border: "1px solid var(--border-light)",
        }}
      >
        {emoji}
      </div>
      <div
        className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white"
        style={{ background: statusColors[status] }}
      />
    </div>
  );
}

// ─── Nav Item ─────────────────────────────────────────────────────────────

function NavItem({ icon, label, active, badge }: { icon: React.ReactNode; label: string; active?: boolean; badge?: string }) {
  return (
    <div
      className="flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all duration-150 group"
      style={{
        background: active ? "var(--highlight)" : "transparent",
        color: active ? "var(--primary)" : "var(--text-secondary)",
      }}
      onMouseEnter={(e) => {
        if (!active) e.currentTarget.style.background = "var(--bg-base)";
      }}
      onMouseLeave={(e) => {
        if (!active) e.currentTarget.style.background = "transparent";
      }}
    >
      <div className="w-5 h-5 flex items-center justify-center">{icon}</div>
      <span className="text-sm font-medium flex-1">{label}</span>
      {badge && (
        <span
          className="text-[10px] font-mono px-1.5 py-0.5 rounded"
          style={{ background: "var(--highlight)", color: "var(--primary)" }}
        >
          {badge}
        </span>
      )}
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────

function StatCard({ stat }: { stat: Stat }) {
  return (
    <div
      className="rounded-xl p-4 transition-all duration-200 hover:shadow-md"
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-light)",
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{
            background: "linear-gradient(135deg, rgba(107,33,168,0.08), rgba(168,85,247,0.08))",
            color: "var(--primary)",
          }}
        >
          {stat.icon}
        </div>
        <div
          className="flex items-center gap-1 text-xs font-mono px-2 py-0.5 rounded-full"
          style={{
            background: stat.positive ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)",
            color: stat.positive ? "var(--success)" : "var(--danger)",
          }}
        >
          <ArrowUpRight size={12} />
          {stat.change}
        </div>
      </div>
      <div className="font-mono text-2xl font-semibold" style={{ color: "var(--text-primary)" }}>
        {stat.value}
      </div>
      <div className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
        {stat.label}
      </div>
    </div>
  );
}

// ─── Agent Card ───────────────────────────────────────────────────────────

function AgentCard({ agent }: { agent: Agent }) {
  return (
    <div
      className="rounded-xl p-4 flex items-center gap-3 transition-all duration-200 hover:shadow-md"
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-light)",
      }}
    >
      <AgentAvatar emoji={agent.avatar} status={agent.status} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            {agent.name}
          </span>
          <span
            className="text-[10px] font-mono px-1.5 py-0.5 rounded"
            style={{ background: "var(--highlight)", color: "var(--primary)" }}
          >
            {agent.role}
          </span>
        </div>
        <div className="flex items-center gap-3 mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
          <span className="font-mono">{agent.tasksCompleted} tasks</span>
          <span className="font-mono">{agent.uptime}</span>
        </div>
      </div>
      <ChevronRight size={16} style={{ color: "var(--text-secondary)" }} />
    </div>
  );
}

// ─── Activity Item ────────────────────────────────────────────────────────

function ActivityRow({ item }: { item: ActivityItem }) {
  const statusIcons = {
    success: <CheckCircle2 size={14} style={{ color: "var(--success)" }} />,
    pending: <Clock size={14} style={{ color: "var(--warning)" }} />,
    error: <AlertCircle size={14} style={{ color: "var(--danger)" }} />,
  };
  return (
    <div className="flex items-center gap-3 py-2.5 border-b last:border-0" style={{ borderColor: "var(--border-light)" }}>
      <div className="flex-shrink-0">{statusIcons[item.status]}</div>
      <div className="flex-1 min-w-0">
        <span className="text-sm" style={{ color: "var(--text-primary)" }}>
          <span className="font-semibold">{item.agent}</span> {item.action}
        </span>
      </div>
      <span className="text-xs font-mono whitespace-nowrap" style={{ color: "var(--text-secondary)" }}>
        {item.time}
      </span>
    </div>
  );
}

// ─── Sample Data ──────────────────────────────────────────────────────────

const agents: Agent[] = [
  { id: "1", name: "Max", role: "Orchestrator", status: "active", avatar: "🤖", tasksCompleted: 142, uptime: "99.8%" },
  { id: "2", name: "Pixel", role: "Creator", status: "active", avatar: "🎨", tasksCompleted: 89, uptime: "97.2%" },
  { id: "3", name: "Sentry", role: "Monitor", status: "idle", avatar: "👁️", tasksCompleted: 234, uptime: "99.9%" },
  { id: "4", name: "Forge", role: "Builder", status: "active", avatar: "⚒️", tasksCompleted: 67, uptime: "95.5%" },
  { id: "5", name: "Link", role: "Integrator", status: "error", avatar: "🔗", tasksCompleted: 45, uptime: "88.3%" },
];

const stats: Stat[] = [
  { label: "Total Tasks", value: "1,284", change: "+12.5%", icon: <Zap size={18} />, positive: true },
  { label: "Active Agents", value: "9/12", change: "75%", icon: <Cpu size={18} />, positive: true },
  { label: "Revenue MTD", value: "$47,850", change: "+8.2%", icon: <DollarSign size={18} />, positive: true },
  { label: "System Health", value: "98.7%", change: "+0.3%", icon: <Activity size={18} />, positive: true },
];

const activities: ActivityItem[] = [
  { id: "1", agent: "Max", action: "deployed The Scorekeeper series to KDP", time: "2m ago", status: "success" },
  { id: "2", agent: "Pixel", action: "generated 7 book cover artworks", time: "15m ago", status: "success" },
  { id: "3", agent: "Forge", action: "building MintBird skill integration", time: "1h ago", status: "pending" },
  { id: "4", agent: "Link", action: "LaunchPadJV API connection failed", time: "2h ago", status: "error" },
  { id: "5", agent: "Sentry", action: "health check: all systems nominal", time: "3h ago", status: "success" },
  { id: "6", agent: "Pixel", action: "created Mission Control dashboard", time: "4h ago", status: "success" },
];

// ─── Dashboard Component ──────────────────────────────────────────────────

export default function Dashboard() {
  const [currentTime, setCurrentTime] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex h-screen" style={{ background: "var(--bg-light)" }}>
      {/* ─── Sidebar ──────────────────────────────────────────────────── */}
      <aside
        className="flex-shrink-0 flex flex-col border-r transition-all duration-200"
        style={{
          width: sidebarCollapsed ? "64px" : "240px",
          background: "var(--bg-card)",
          borderColor: "var(--border-light)",
        }}
      >
        {/* Logo */}
        <div
          className="flex items-center gap-3 px-4 py-4 border-b"
          style={{ borderColor: "var(--border-light)", height: "60px" }}
        >
          <PixelIcon char="MC" label="Mission Control" />
          {!sidebarCollapsed && (
            <div>
              <div className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                Mission Control
              </div>
              <div className="text-[10px] font-mono" style={{ color: "var(--text-secondary)" }}>
                v2.0.1
              </div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          <NavItem icon={<Layers size={16} />} label="Dashboard" active badge="9" />
          <NavItem icon={<Bot size={16} />} label="Agents" badge="5" />
          <NavItem icon={<BarChart3 size={16} />} label="Analytics" />
          <NavItem icon={<Globe size={16} />} label="Deployments" />
          <NavItem icon={<Users size={16} />} label="Team" />
          <NavItem icon={<TrendingUp size={16} />} label="Growth" />
          <NavItem icon={<Bell size={16} />} label="Activity" />
          <div className="pt-4">
            <NavItem icon={<Shield size={16} />} label="Settings" />
          </div>
        </nav>

        {/* Bottom status */}
        <div
          className="px-4 py-3 border-t"
          style={{ borderColor: "var(--border-light)" }}
        >
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ background: "var(--success)" }} />
              <span className="text-xs font-mono" style={{ color: "var(--text-secondary)" }}>
                All systems nominal
              </span>
            </div>
          )}
          <button
            className="mt-2 text-xs font-mono w-full text-left"
            style={{ color: "var(--text-secondary)" }}
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            {sidebarCollapsed ? "▶" : "◀ Collapse"}
          </button>
        </div>
      </aside>

      {/* ─── Main Content ──────────────────────────────────────────────── */}
      <main className="flex-1 overflow-y-auto">
        {/* Header */}
        <header
          className="sticky top-0 z-10 flex items-center justify-between px-6 py-3 border-b pixel-grid-bg"
          style={{
            background: "var(--bg-card)",
            borderColor: "var(--border-light)",
          }}
        >
          <div>
            <h1 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
              Dashboard
            </h1>
            <p className="text-xs font-mono mt-0.5" style={{ color: "var(--text-secondary)" }}>
              {currentTime} UTC
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Bell size={18} style={{ color: "var(--text-secondary)" }} />
              <div
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center"
                style={{
                  background: "var(--danger)",
                  color: "white",
                  fontSize: "9px",
                  fontFamily: "var(--font-mono)",
                }}
              >
                3
              </div>
            </div>
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
              style={{
                background: "linear-gradient(135deg, var(--primary), var(--accent))",
                color: "white",
                fontSize: "14px",
                imageRendering: "pixelated",
              }}
            >
              🧑
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="p-6 space-y-6 max-w-7xl mx-auto">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat, i) => (
              <StatCard key={i} stat={stat} />
            ))}
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Agents Column */}
            <div className="lg:col-span-2 space-y-4">
              {/* Section header with pixel grid */}
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
                  <Bot size={16} style={{ color: "var(--primary)" }} />
                  Active Agents
                </h2>
                <button className="text-xs font-mono flex items-center gap-1" style={{ color: "var(--accent)" }}>
                  View All <ChevronRight size={12} />
                </button>
              </div>

              <div className="space-y-2">
                {agents.map((agent) => (
                  <AgentCard key={agent.id} agent={agent} />
                ))}
              </div>

              {/* Pixel Progress Section */}
              <div
                className="rounded-xl p-5"
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border-light)",
                }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <PixelIcon char="📊" label="Progress" />
                  <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                    Mission Progress
                  </span>
                </div>
                <div className="space-y-3">
                  <PixelProgressBar value={7} max={7} label="Books Created" />
                  <PixelProgressBar value={5} max={7} label="Covers Designed" />
                  <PixelProgressBar value={3} max={5} label="Skills Installed" />
                  <PixelProgressBar value={0} max={3} label="LaunchPad Integrations" />
                </div>
              </div>
            </div>

            {/* Activity Feed */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
                  <Activity size={16} style={{ color: "var(--primary)" }} />
                  Recent Activity
                </h2>
                <span
                  className="text-[10px] font-mono px-1.5 py-0.5 rounded"
                  style={{ background: "rgba(107,33,168,0.08)", color: "var(--primary)" }}
                >
                  LIVE
                </span>
              </div>

              <div
                className="rounded-xl p-4"
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border-light)",
                }}
              >
                {activities.map((item) => (
                  <ActivityRow key={item.id} item={item} />
                ))}
              </div>

              {/* Quick Stats */}
              <div
                className="rounded-xl p-4 pixel-grid-bg"
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border-light)",
                }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <PixelIcon char="⚡" label="Quick Stats" />
                  <span className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                    Top Performers
                  </span>
                </div>
                <div className="space-y-2">
                  {[
                    { name: "Sentry", score: "998", label: "Uptime Score" },
                    { name: "Max", score: "142", label: "Tasks Completed" },
                    { name: "Pixel", score: "47", label: "Artifacts Created" },
                  ].map((p, i) => (
                    <div key={i} className="flex items-center justify-between py-1.5 border-b last:border-0" style={{ borderColor: "var(--border-light)" }}>
                      <span className="text-xs font-medium" style={{ color: "var(--text-primary)" }}>
                        {p.name}
                      </span>
                      <span className="font-mono text-xs" style={{ color: "var(--accent)" }}>
                        {p.score} {p.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Status Bar */}
          <div
            className="rounded-xl px-4 py-3 flex items-center justify-between text-xs font-mono"
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-light)",
              color: "var(--text-secondary)",
            }}
          >
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--success)" }} />
                System OK
              </span>
              <span>Uptime: 14d 6h 32m</span>
              <span>Agents: 9/12</span>
            </div>
            <div className="flex items-center gap-2">
              <span>Last deployed: 2m ago</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
