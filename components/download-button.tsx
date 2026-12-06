"use client";

import { Download, ExternalLink } from "lucide-react";

export function DownloadButton({ id, url, label = "Baixar agora" }: { id: string; url: string; label?: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="button button-primary download-main-button"
      onClick={() => {
        void fetch(`/api/items/${id}/download`, { method: "POST", keepalive: true }).catch(() => undefined);
      }}
    >
      <Download size={19} /> {label} <ExternalLink size={15} />
    </a>
  );
}
