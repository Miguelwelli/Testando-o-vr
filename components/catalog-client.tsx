"use client";

import { useMemo, useState } from "react";
import { ArrowDownWideNarrow, Gamepad2, Grid2X2, Palette, Search, Sparkles, Wrench, X } from "lucide-react";
import { CATEGORY_META, type CatalogItem, type Category } from "@/lib/types";
import { ItemCard } from "./item-card";

const filters: { value: "all" | Category; label: string; icon: typeof Gamepad2 }[] = [
  { value: "all", label: "Todos", icon: Grid2X2 },
  { value: "games", label: "Jogos PS4", icon: Gamepad2 },
  { value: "themes", label: "Temas", icon: Palette },
  { value: "homebrew", label: "Homebrews", icon: Wrench },
];

export function CatalogClient({
  items,
  initialCategory = "all",
  initialQuery = "",
}: {
  items: CatalogItem[];
  initialCategory?: "all" | Category;
  initialQuery?: string;
}) {
  const [category, setCategory] = useState<"all" | Category>(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState("featured");
  const [limit, setLimit] = useState(9);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const result = items.filter((item) => {
      const matchesCategory = category === "all" || item.category === category;
      const matchesQuery = !term || [item.title, item.subtitle, item.description, ...item.tags].join(" ").toLowerCase().includes(term);
      return matchesCategory && matchesQuery;
    });
    return result.sort((a, b) => {
      if (sort === "name") return a.title.localeCompare(b.title, "pt-BR");
      if (sort === "recent") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return Number(b.featured) - Number(a.featured) || b.downloads - a.downloads;
    });
  }, [items, category, query, sort]);

  const counts = useMemo(
    () => ({
      all: items.length,
      games: items.filter((item) => item.category === "games").length,
      themes: items.filter((item) => item.category === "themes").length,
      homebrew: items.filter((item) => item.category === "homebrew").length,
    }),
    [items],
  );

  return (
    <section id="catalogo" className="catalog-section section">
      <div className="container">
        <div className="section-heading catalog-heading">
          <div>
            <span className="eyebrow"><Sparkles size={14} /> Catálogo completo</span>
            <h2>Encontre seu próximo <span className="gradient-text">destaque</span></h2>
            <p>Filtre por categoria e encontre exatamente o que você procura.</p>
          </div>
          <div className="catalog-count"><strong>{filtered.length}</strong><span>{filtered.length === 1 ? "item encontrado" : "itens encontrados"}</span></div>
        </div>

        <div className="catalog-toolbar">
          <div className="filter-tabs" role="tablist" aria-label="Filtrar por categoria">
            {filters.map((filter) => {
              const Icon = filter.icon;
              return (
                <button
                  key={filter.value}
                  type="button"
                  role="tab"
                  aria-selected={category === filter.value}
                  className={category === filter.value ? "active" : ""}
                  onClick={() => { setCategory(filter.value); setLimit(9); }}
                >
                  <Icon size={16} /> {filter.label} <span>{counts[filter.value]}</span>
                </button>
              );
            })}
          </div>
          <div className="catalog-tools">
            <label className="catalog-search">
              <Search size={17} />
              <input value={query} onChange={(event) => { setQuery(event.target.value); setLimit(9); }} placeholder="Buscar no catálogo..." aria-label="Buscar no catálogo" />
              {query && <button type="button" onClick={() => setQuery("")} aria-label="Limpar busca"><X size={14} /></button>}
            </label>
            <label className="sort-select">
              <ArrowDownWideNarrow size={16} />
              <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Ordenar itens">
                <option value="featured">Destaques</option>
                <option value="recent">Mais recentes</option>
                <option value="name">Nome A–Z</option>
              </select>
            </label>
          </div>
        </div>

        {filtered.length > 0 ? (
          <>
            <div className="items-grid">
              {filtered.slice(0, limit).map((item) => <ItemCard key={item.id} item={item} />)}
            </div>
            {limit < filtered.length && (
              <div className="load-more-wrap">
                <button type="button" className="button button-secondary" onClick={() => setLimit((value) => value + 9)}>
                  Carregar mais itens <span>({filtered.length - limit})</span>
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <span className="empty-icon"><Search size={28} /></span>
            <h3>Nenhum item por aqui</h3>
            <p>Tente outra busca ou selecione uma categoria diferente.</p>
            <button type="button" className="button button-secondary" onClick={() => { setQuery(""); setCategory("all"); }}>Limpar filtros</button>
          </div>
        )}
      </div>
    </section>
  );
}
