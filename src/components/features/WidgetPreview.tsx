"use client";

interface WidgetPreviewProps {
  projectId: string;
  theme: "light" | "dark";
}

export function WidgetPreview({ projectId, theme }: WidgetPreviewProps) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "";
  const scriptUrl = `${appUrl}/api/widget/${projectId}`;

  return (
    <div className="space-y-3">
      <h3 className="font-heading font-semibold text-text-primary">
        Live Preview
      </h3>
      <div
        className={`border border-border rounded-lg p-6 ${
          theme === "dark" ? "bg-slate-800" : "bg-white"
        }`}
      >
        <div className="border border-border/50 rounded-lg p-4 mx-auto max-w-[360px]">
          <div className="text-center text-sm text-text-secondary mb-2">
            Device Preview
          </div>
          <div className="border border-border rounded-md p-4 bg-white min-h-[120px] flex items-center justify-center">
            <div className="text-sm text-text-secondary">
              Widget loads from:
              <br />
              <code className="font-mono text-xs text-primary break-all">
                {scriptUrl}
              </code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
