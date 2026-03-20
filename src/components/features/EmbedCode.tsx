"use client";

import { CodeBlock } from "@/components/ui/CodeBlock";

interface EmbedCodeProps {
  projectId: string;
}

export function EmbedCode({ projectId }: EmbedCodeProps) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://pricemap.app";
  const scriptTag = `<script src="${appUrl}/api/widget/${projectId}" defer></script>`;
  const divTag = `<div data-pricemap></div>`;

  return (
    <div className="space-y-4">
      <h3 className="font-heading font-semibold text-text-primary">
        Embed Code
      </h3>
      <p className="text-sm text-text-secondary">
        Add these two lines to your pricing page:
      </p>
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-heading font-semibold text-text-secondary mb-1">
            1. Add this script tag in your HTML
          </label>
          <CodeBlock code={scriptTag} />
        </div>
        <div>
          <label className="block text-xs font-heading font-semibold text-text-secondary mb-1">
            2. Place this div where you want the widget
          </label>
          <CodeBlock code={divTag} />
        </div>
      </div>
    </div>
  );
}
