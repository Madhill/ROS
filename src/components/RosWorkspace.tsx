"use client";

import React from "react";
import { useRos } from "@/context/RosContext";
import { AppShell } from "@/components/layout/AppShell";

export function WorkspacePage({
  children,
  instantRender = false,
}: {
  children: React.ReactNode;
  instantRender?: boolean;
}) {
  const { hydrated } = useRos();

  return (
    <AppShell>
      {!hydrated && !instantRender ? (
        <div className="flex min-h-[55vh] items-center justify-center">
          <div className="rounded-[8px] border border-ax-border bg-ax-surface px-6 py-4 text-sm font-semibold text-ax-text shadow-xs">
            Laster Helhetlig ROS-analyse…
          </div>
        </div>
      ) : (
        children
      )}
    </AppShell>
  );
}
