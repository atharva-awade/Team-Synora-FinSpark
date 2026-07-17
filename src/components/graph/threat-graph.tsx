"use client";

import { useMemo } from "react";
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Handle,
  Position,
  MarkerType,
  type Node,
  type Edge,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Database, Landmark, Server, ShieldAlert, Crosshair, Skull, KeyRound } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { USERS, RESOURCES } from "@/lib/seed";
import { TIER_CLASSES } from "@/lib/ui";
import { tierFor } from "@/lib/trust-engine";
import { cn } from "@/lib/cn";

/* ---------- custom nodes ---------- */

function UserNode({ data }: NodeProps) {
  const d = data as { name: string; role: string; initials: string; tier: keyof typeof TIER_CLASSES };
  const c = TIER_CLASSES[d.tier];
  return (
    <div className="w-[178px] rounded-xl border border-border bg-panel px-3 py-2 shadow-sm">
      <Handle type="source" position={Position.Right} className="!bg-brand" />
      <div className="flex items-center gap-2">
        <div className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[11px] font-semibold", c.bg, c.text)}>
          {d.initials}
        </div>
        <div className="min-w-0">
          <div className="truncate text-[12px] font-semibold text-fg">{d.name}</div>
          <div className="truncate text-[10px] text-muted">{d.role}</div>
        </div>
      </div>
    </div>
  );
}

const RES_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  database: Database,
  "payment-gateway": Landmark,
  "admin-console": Server,
  fileshare: Server,
  "domain-controller": ShieldAlert,
  hsm: KeyRound,
};

function ResourceNode({ data }: NodeProps) {
  const d = data as { name: string; type: string; sensitivity: number; honeypot?: boolean };
  const Icon = d.honeypot ? Crosshair : RES_ICON[d.type] ?? Server;
  return (
    <div
      className={cn(
        "w-[188px] rounded-xl border px-3 py-2 shadow-sm",
        d.honeypot ? "border-dashed border-elevated/60 bg-elevated/5" : "border-border bg-panel",
      )}
    >
      <Handle type="target" position={Position.Left} className="!bg-brand" />
      <Handle type="source" position={Position.Right} className="!bg-brand" />
      <div className="flex items-center gap-2">
        <div
          className={cn(
            "grid h-8 w-8 shrink-0 place-items-center rounded-lg",
            d.honeypot ? "bg-elevated/15 text-elevated" : "bg-brand/10 text-brand",
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-[12px] font-semibold text-fg">{d.name}</div>
          <div className="flex items-center gap-1.5 text-[10px] text-muted">
            <span>Sensitivity {d.sensitivity}</span>
            {d.honeypot && <span className="rounded bg-elevated/20 px-1 font-semibold text-elevated">DECOY</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

function AttackerNode({ data }: NodeProps) {
  const d = data as { label: string };
  return (
    <div className="w-[178px] rounded-xl border border-critical/50 bg-critical/10 px-3 py-2 shadow-md">
      <Handle type="source" position={Position.Right} className="!bg-critical" />
      <div className="flex items-center gap-2">
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-critical/20 text-critical">
          <Skull className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-[12px] font-semibold text-critical">finacle_dba*</div>
          <div className="truncate text-[10px] text-muted">{d.label}</div>
        </div>
      </div>
    </div>
  );
}

const nodeTypes = { user: UserNode, resource: ResourceNode, attacker: AttackerNode };

/* ---------- graph builder ---------- */

const USER_POS: Record<string, { x: number; y: number }> = {
  "u-rahul": { x: 20, y: 40 },
  "u-meera": { x: 20, y: 150 },
  "u-vikram": { x: 20, y: 260 },
  "u-aisha": { x: 20, y: 370 },
  "u-deepak": { x: 20, y: 480 },
};
const RES_POS: Record<string, { x: number; y: number }> = {
  "r-core-db": { x: 360, y: 20 },
  "r-swift": { x: 360, y: 130 },
  "r-domain": { x: 360, y: 240 },
  "r-hsm": { x: 360, y: 350 },
  "r-siem": { x: 360, y: 460 },
  "r-atm": { x: 360, y: 560 },
  "r-decoy-vip": { x: 720, y: 120 },
  "r-decoy-admin": { x: 720, y: 320 },
};
const NORMAL_EDGES: [string, string][] = [
  ["u-rahul", "r-core-db"],
  ["u-meera", "r-swift"],
  ["u-vikram", "r-domain"],
  ["u-vikram", "r-siem"],
  ["u-aisha", "r-siem"],
  ["u-aisha", "r-hsm"],
  ["u-deepak", "r-atm"],
];

export function ThreatGraph() {
  const sessions = useAppStore((s) => s.sessions);
  const attackStep = useAppStore((s) => s.attackStep);

  const { nodes, edges } = useMemo(() => {
    const tierOf = (userId: string) => {
      const sess = sessions.find((s) => s.userId === userId && !s.scripted);
      return sess ? sess.tier : tierFor(90);
    };

    const nodes: Node[] = [
      ...USERS.filter((u) => USER_POS[u.id]).map((u) => ({
        id: u.id,
        type: "user",
        position: USER_POS[u.id],
        data: { name: u.name, role: u.role, initials: u.initials, tier: tierOf(u.id) },
      })),
      ...RESOURCES.filter((r) => RES_POS[r.id]).map((r) => ({
        id: r.id,
        type: "resource",
        position: RES_POS[r.id],
        data: { name: r.name, type: r.type, sensitivity: r.sensitivity, honeypot: r.honeypot },
      })),
    ];

    const edges: Edge[] = NORMAL_EDGES.map(([s, t]) => ({
      id: `${s}-${t}`,
      source: s,
      target: t,
      style: { stroke: "var(--border-strong)", strokeWidth: 1.5 },
      markerEnd: { type: MarkerType.ArrowClosed, color: "var(--border-strong)" },
    }));

    if (attackStep > 0) {
      nodes.push({
        id: "attacker",
        type: "attacker",
        position: { x: 20, y: -80 },
        data: { label: "Rotterdam · unmanaged" },
      });
      const atk = (target: string, label: string, active: boolean, thick = false): Edge => ({
        id: `atk-${target}`,
        source: "attacker",
        target,
        animated: active,
        label,
        labelBgStyle: { fill: "var(--panel)" },
        labelStyle: { fill: "var(--critical)", fontSize: 10, fontWeight: 600 },
        style: { stroke: active ? "var(--critical)" : "var(--border)", strokeWidth: thick ? 2.6 : 1.8, opacity: active ? 1 : 0.35 },
        markerEnd: { type: MarkerType.ArrowClosed, color: active ? "var(--critical)" : "var(--border)" },
      });
      edges.push(atk("r-core-db", "reuse", attackStep >= 1));
      edges.push(atk("r-domain", "recon", attackStep >= 2));
      edges.push(atk("r-decoy-vip", "exfil", attackStep >= 3, true));
    }

    return { nodes, edges };
  }, [sessions, attackStep]);

  return (
    <div className="h-[560px] w-full overflow-hidden rounded-2xl border border-border bg-panel-2">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.15 }}
        nodesDraggable={false}
        nodesConnectable={false}
        proOptions={{ hideAttribution: true }}
        minZoom={0.4}
        maxZoom={1.5}
      >
        <Background variant={BackgroundVariant.Dots} gap={22} size={1} color="var(--border)" />
      </ReactFlow>
    </div>
  );
}
