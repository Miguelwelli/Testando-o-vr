export type Category = "games" | "themes" | "homebrew";
export type ItemStatus = "published" | "pending" | "draft" | "rejected";
export type ItemSource = "manual" | "github";

export interface CatalogItem {
  id: string;
  title: string;
  subtitle: string;
  category: Category;
  description: string;
  version: string;
  size: string;
  platform: string;
  coverImage: string;
  downloadUrl: string;
  sourceUrl: string;
  featured: boolean;
  status: ItemStatus;
  downloads: number;
  source: ItemSource;
  tags: string[];
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DiscoveryRun {
  id: string;
  startedAt: string;
  finishedAt: string;
  status: "success" | "partial" | "error";
  found: number;
  added: number;
  message: string;
  trigger: "manual" | "automatic";
}

export interface StoreSettings {
  discoveryEnabled: boolean;
  discoveryIntervalHours: number;
  lastDiscoveryAt: string | null;
}

export interface StoreData {
  items: CatalogItem[];
  settings: StoreSettings;
  discoveryRuns: DiscoveryRun[];
}

export interface ItemInput {
  title: string;
  subtitle?: string;
  category: Category;
  description?: string;
  version?: string;
  size?: string;
  platform?: string;
  coverImage?: string;
  downloadUrl?: string;
  sourceUrl?: string;
  featured?: boolean;
  status?: ItemStatus;
  tags?: string[];
}

export const CATEGORY_META: Record<
  Category,
  { label: string; singular: string; description: string; cover: string; color: string }
> = {
  games: {
    label: "Jogos PS4",
    singular: "Jogo",
    description: "Jogos, experiências e projetos para o seu console.",
    cover: "/images/cover-game.jpg",
    color: "#8b5cf6",
  },
  themes: {
    label: "Temas",
    singular: "Tema",
    description: "Personalize a tela inicial do seu PlayStation 4.",
    cover: "/images/cover-theme.jpg",
    color: "#22d3ee",
  },
  homebrew: {
    label: "Homebrews",
    singular: "Homebrew",
    description: "Ferramentas e projetos da comunidade para PS4.",
    cover: "/images/cover-homebrew.jpg",
    color: "#34d399",
  },
};

export const STATUS_META: Record<ItemStatus, { label: string; color: string }> = {
  published: { label: "Publicado", color: "#34d399" },
  pending: { label: "Aguardando", color: "#fbbf24" },
  draft: { label: "Rascunho", color: "#94a3b8" },
  rejected: { label: "Rejeitado", color: "#fb7185" },
};
