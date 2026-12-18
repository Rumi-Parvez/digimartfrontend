"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity } from "lucide-react";
import { api, ApiResponse } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

interface ActivityItem {
  id: string;
  title: string;
  message: string;
  meta?: { action?: string; targetType?: string; actorRole?: string };
  createdAt: string;
}

export default function AdminActivityPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "activity"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<ActivityItem[]>>("/admin/activity?limit=30");
      return res.data.data;
    },
  });

  const logs = data || [];

  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Activity Logs"
      subtitle="Audit trail of administrative actions across DigiMart"
    >
      <div className="glass-panel rounded-2xl p-5">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-neutral-100" />
            ))}
          </div>
        ) : logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Activity className="mb-2 h-7 w-7 text-neutral-300" />
            <p className="text-sm font-semibold text-black">No activity logged yet</p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {logs.map((log) => (
              <div key={log.id} className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-black">{log.title}</p>
                  <p className="text-xs text-neutral-600">{log.message}</p>
                </div>
                <span className="shrink-0 text-[11px] text-neutral-400">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
