"use client";

import { useState } from "react";

interface CodeBlockProps {
  code: string;
}

export function CodeBlock({ code }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative bg-text-primary rounded-lg p-4 font-mono text-sm text-surface overflow-x-auto">
      <button
        onClick={handleCopy}
        className="absolute top-3 right-3 text-surface/70 hover:text-surface text-xs font-body cursor-pointer transition-all duration-fast focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/12 rounded px-1.5 py-0.5"
      >
        {copied ? (
          <span style={{ animation: "check-pop 200ms ease-out" }}>Copied!</span>
        ) : (
          "Copy"
        )}
      </button>
      <pre className="whitespace-pre-wrap break-all">{code}</pre>
    </div>
  );
}
