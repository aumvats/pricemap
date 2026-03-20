import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { Project } from "@/types";
import { formatDistanceToNow } from "date-fns";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const tiers = project.tiers || [];
  const mainPrice = tiers[0]?.price;

  return (
    <Link href={`/project/${project.id}`}>
      <Card className="p-5 cursor-pointer hover:translate-y-[-1px]">
        <div className="flex items-start justify-between mb-3">
          <h3 className="font-heading font-semibold text-lg text-text-primary">
            {project.name}
          </h3>
          <Badge variant={project.status === "active" ? "success" : "warning"}>
            {project.status === "active" ? "Active" : "Draft"}
          </Badge>
        </div>
        {mainPrice !== undefined && (
          <p className="font-mono text-lg text-text-primary mb-2">
            {project.base_currency} {mainPrice.toFixed(2)}
          </p>
        )}
        <div className="flex items-center gap-3 text-sm text-text-secondary">
          <Badge variant="info">{tiers.length} tier{tiers.length !== 1 ? "s" : ""}</Badge>
          <span>
            Updated{" "}
            {formatDistanceToNow(new Date(project.updated_at), {
              addSuffix: true,
            })}
          </span>
        </div>
      </Card>
    </Link>
  );
}
