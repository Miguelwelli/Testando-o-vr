import { randomUUID } from "crypto";
import { createItem, getStore, recordDiscoveryRun } from "./store";
import { CATEGORY_META, type Category, type DiscoveryRun } from "./types";

interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  topics?: string[];
  stargazers_count?: number;
  updated_at?: string;
  owner?: { avatar_url?: string };
}

const SOURCES: { category: Category; query: string; label: string }[] = [
  { category: "homebrew", query: "ps4 homebrew", label: "GitHub · PS4 Homebrew" },
  { category: "themes", query: "ps4 theme", label: "GitHub · PS4 Themes" },
  { category: "games", query: "ps4 game open source", label: "GitHub · PS4 Open Source Games" },
];

const headers = () => ({
  Accept: "application/vnd.github+json",
  "User-Agent": "NexusPS4-Discovery/1.0",
  "X-GitHub-Api-Version": "2022-11-28",
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
});

async function searchRepos(query: string): Promise<GitHubRepo[]> {
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=updated&order=desc&per_page=5`;
  const response = await fetch(url, { headers: headers(), cache: "no-store", signal: AbortSignal.timeout(12_000) });
  if (!response.ok) {
    throw new Error(`GitHub respondeu ${response.status}`);
  }
  const data = (await response.json()) as { items?: GitHubRepo[] };
  return data.items ?? [];
}

function prettyTitle(name: string) {
  return name
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .slice(0, 140);
}

function isRelevant(repo: GitHubRepo, category: Category) {
  const primary = `${repo.name} ${repo.description ?? ""}`.toLowerCase();
  const text = `${primary} ${(repo.topics ?? []).join(" ")}`.toLowerCase();
  if (category === "themes") {
    return /\bps4[\s_-]*(theme|tema|avatar)\b|\b(theme|tema|avatar)\b.*\bfor\s+ps4\b|\bplaystation\s*4[\s_-]*(theme|tema|avatar)\b/.test(primary);
  }
  if (category === "games") {
    return /\bps4\s+(game|homebrew|prototype)\b|\b(game|homebrew|prototype)\s+(for|on)\s+ps4\b|\bplaystation\s*4\s+(game|homebrew)\b/.test(primary);
  }
  const mentionsPs4 = /\bps4\b|playstation\s*4|\borbis\b/.test(text);
  return mentionsPs4 && /homebrew|payload|tool|utility|terminal|debug|sdk|manager|backup|health|hen/.test(text);
}

async function findDownloadUrl(fullName: string): Promise<string> {
  try {
    const response = await fetch(`https://api.github.com/repos/${fullName}/releases/latest`, {
      headers: headers(),
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) return "";
    const release = (await response.json()) as { html_url?: string; assets?: { browser_download_url?: string }[] };
    return release.assets?.[0]?.browser_download_url || release.html_url || "";
  } catch {
    return "";
  }
}

export async function runDiscovery(trigger: "manual" | "automatic" = "manual"): Promise<DiscoveryRun> {
  const startedAt = new Date().toISOString();
  let found = 0;
  let added = 0;
  const errors: string[] = [];
  const store = await getStore();

  for (const source of SOURCES) {
    try {
      const repos = await searchRepos(source.query);
      for (const repo of repos.slice(0, 4)) {
        if (!isRelevant(repo, source.category)) continue;
        found += 1;
        const exists = store.items.some(
          (item) => item.sourceUrl.toLowerCase() === repo.html_url.toLowerCase() || item.title.toLowerCase() === prettyTitle(repo.name).toLowerCase(),
        );
        if (exists) continue;

        const description = (repo.description || `Projeto encontrado automaticamente no GitHub pela fonte ${source.label}.`)
          .slice(0, 900);
        const downloadUrl = await findDownloadUrl(repo.full_name);
        const item = await createItem(
          {
            title: prettyTitle(repo.name),
            subtitle: repo.full_name,
            category: source.category,
            description: `${description}\n\nEste item foi encontrado pelo robô e está aguardando sua revisão. Confira a fonte antes de publicar.`,
            version: "A revisar",
            size: "—",
            platform: "PS4",
            coverImage: repo.owner?.avatar_url || CATEGORY_META[source.category].cover,
            downloadUrl,
            sourceUrl: repo.html_url,
            featured: false,
            status: "pending",
            tags: (repo.topics || []).slice(0, 5),
          },
          "github",
        );
        store.items.unshift(item);
        added += 1;
      }
    } catch (error) {
      errors.push(`${source.label}: ${error instanceof Error ? error.message : "falha na consulta"}`);
    }
  }

  const status: DiscoveryRun["status"] = errors.length === 0 ? "success" : errors.length === SOURCES.length ? "error" : "partial";
  const message =
    status === "success"
      ? `${found} projetos analisados. ${added} novo(s) item(ns) na fila de aprovação.`
      : `${found} projetos analisados. ${added} novo(s) item(ns). ${errors.join(" · ")}`;
  const run: DiscoveryRun = {
    id: randomUUID(),
    startedAt,
    finishedAt: new Date().toISOString(),
    status,
    found,
    added,
    message,
    trigger,
  };
  await recordDiscoveryRun(run);
  return run;
}

export { SOURCES as DISCOVERY_SOURCES };
