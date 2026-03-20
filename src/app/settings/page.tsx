"use client";

import { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { Profile } from "@/types";

export default function SettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const loading = false;

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="border-b border-border px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <Link
            href="/dashboard"
            className="text-sm text-text-secondary hover:text-text-primary transition-colors"
          >
            ← Dashboard
          </Link>
          <span className="font-heading font-semibold text-text-primary">
            Account Settings
          </span>
        </div>
      </nav>

      <main className="flex-1 px-4 py-8">
        <div className="max-w-lg mx-auto space-y-6" style={{ animation: "fade-in-up 400ms ease-out both" }}>
          {loading ? (
            <Card className="p-6">
              <div
                className="h-5 bg-surface rounded w-40"
                style={{
                  animation: "pulse-skeleton 2s ease-in-out infinite",
                }}
              />
            </Card>
          ) : (
            <>
              <Card className="p-6">
                <h2 className="font-heading font-semibold text-lg text-text-primary mb-4">
                  Profile
                </h2>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-border/50">
                    <span className="text-text-secondary text-sm">Email</span>
                    <span className="text-text-primary text-sm font-mono">
                      {profile?.email || "—"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-text-secondary text-sm">
                      Member since
                    </span>
                    <span className="text-text-primary text-sm">
                      {profile?.created_at
                        ? new Date(profile.created_at).toLocaleDateString()
                        : "—"}
                    </span>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h2 className="font-heading font-semibold text-lg text-text-primary mb-4">
                  Plan
                </h2>
                <div className="flex items-center justify-between">
                  <div>
                    <Badge
                      variant={
                        profile?.plan === "pro" ? "success" : "info"
                      }
                    >
                      {profile?.plan === "pro" ? "Pro" : "Free"}
                    </Badge>
                  </div>
                  {(!profile || profile.plan === "free") && (
                    <Link
                      href="/pricing"
                      className="text-sm text-primary hover:underline font-medium"
                    >
                      Upgrade to Pro →
                    </Link>
                  )}
                </div>
              </Card>

              <Card className="p-6">
                <h2 className="font-heading font-semibold text-lg text-text-primary mb-4">
                  Billing
                </h2>
                <p className="text-text-secondary text-sm">
                  Billing management will be available after connecting a payment
                  method.
                </p>
              </Card>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
