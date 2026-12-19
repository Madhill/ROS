"use client";

import React from "react";
import { ThemeProvider } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext";
import { RosProvider } from "@/context/RosContext";
import { FreeAccountModal } from "@/components/auth/FreeAccountModal";

export function RosProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RosProvider>
          {children}
          <FreeAccountModal />
        </RosProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
