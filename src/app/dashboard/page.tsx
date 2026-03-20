"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProjectCard } from "@/components/features/ProjectCard";
import type { Project, Profile } from "@/types";

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/projects");
        if (!res.ok) throw new Error("Failed to load projects");
        const data = await res.json();
        setProjects(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const maxProjects = profile?.plan === "pro" ? 3 : 1;

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="border-b border-border px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="font-heading font-bold text-lg text-text-primary hover:text-primary transition-colors duration-fast"
          >
            PriceMap
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/settings"
              className="text-sm text-text-secondary hover:text-text-primary transition-colors duration-fast"
            >
              Settings
            </Link>
          </div>
        </div>
      </nav>

      <main className="flex-1 px-4 py-8">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-8">
          {/* Main content */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <h1 className="font-heading font-semibold text-2xl text-text-primary">
                Your Projects
              </h1>
              <Link href="/project/new">
                <Button disabled={projects.length >= maxProjects}>
                  New Project +
                </Button>
              </Link>
            </div>

            {loading && (
              <div className="grid md:grid-cols-2 gap-4">
                {[1, 2].map((i) => (
                  <Card key={i} className="p-5">
                    <div
                      className="h-5 bg-surface rounded w-32 mb-3"
                      style={{
                        animation: "pulse-skeleton 2s ease-in-out infinite",
                      }}
                    />
                    <div
                      className="h-6 bg-surface rounded w-20 mb-2"
                      style={{
                        animation: "pulse-skeleton 2s ease-in-out infinite",
                      }}
                    />
                    <div
                      className="h-4 bg-surface rounded w-40"
                      style={{
                        animation: "pulse-skeleton 2s ease-in-out infinite",
                      }}
                    />
                  </Card>
                ))}
              </div>
            )}

            {error && (
              <Card className="p-6 text-center border-l-4 border-l-error">
                <p className="text-error font-medium mb-2">{error}</p>
                <Button
                  variant="secondary"
                  onClick={() => window.location.reload()}
                >
                  Retry
                </Button>
              </Card>
            )}

            {!loading && !error && projects.length === 0 && (
              <Card className="p-8 text-center">
                <p className="text-text-secondary mb-4">
                  No projects yet. Create your first pricing project to get
                  started.
                </p>
                <Link href="/project/new">
                  <Button>Create First Project</Button>
                </Link>
              </Card>
            )}

            {!loading && !error && projects.length > 0 && (
              <div className="grid md:grid-cols-2 gap-4">
                {projects.map((project, i) => (
                  <div
                    key={project.id}
                    style={{ animation: `fade-in-up 400ms ease-out ${i * 60}ms both` }}
                  >
                    <ProjectCard project={project} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:w-64 space-y-4">
            <Card className="p-4">
              <h3 className="font-heading font-semibold text-sm text-text-primary mb-3">
                Usage
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">Projects</span>
                  <span className="font-mono text-text-primary">
                    {projects.length}/{maxProjects}
                  </span>
                </div>
                <div className="w-full h-2 bg-surface rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{
                      width: `${Math.min((projects.length / maxProjects) * 100, 100)}%`,
                    }}
                  />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <Badge variant={profile?.plan === "pro" ? "success" : "info"}>
                  {profile?.plan === "pro" ? "Pro" : "Free"}
                </Badge>
              </div>
              {(!profile || profile.plan === "free") && (
                <Link
                  href="/pricing"
                  className="block mt-3 text-sm text-primary hover:underline"
                >
                  Upgrade to Pro →
                </Link>
              )}
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
