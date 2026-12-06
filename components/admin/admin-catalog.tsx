"use client";

import { useMemo, useState } from "react";
import { Check, ExternalLink, FolderPlus, Gamepad2, PackageSearch, Palette, Pencil, Search, Trash2, Wrench } from "lucide-react";
import { CATEGORY_META, STATUS_META, type CatalogItem, type Category, type ItemStatus } from "@/lib/types";

const categoryIcons = { games: Gamepad2, themes: Palette, homebrew: Wrench };
const statusFilters: { value: "all" | ItemStatus; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "published", label: "Publicados" },
  { value: "pending", label: "Aguardando" },
  { value: "draft", label: "Rascunhos" },
  { value: "rejected", label: "Rejeitados" },
];

export function AdminCatalog({
  items,
  onNew,
  onEdit,
  onStatus,
  onDelete,
}: {
  items: CatalogItem[];
  onNew: () => void;
  onEdit: (item: CatalogItem) => void;
  onStatus: (item: CatalogItem, status: ItemStatus) => void;
  onDelete: (item: CatalogItem) => void;
}) {
  const [status, setStatus] = useState<"all" | ItemStatus>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return items.filter((item) => (status === "all" || item.status === status) && (!term || `${item.title} ${item.subtitle} ${item.tags.join(" ")}`.toLowerCase().includes(term)));
  }, [items, status, query]);

  const counts = {
    all: items.length,
    published: items.filter((item) => item.status === "published").length,
    pending: items.filter((item) => item.status === "pending").length,
    draft: items.filter((item) => item.status === "draft").length,
    rejected: items.filter((item) => item.status === "rejected").length,
  };

  return (
    <>
      <div className="admin-filters">
        <div className="admin-filter-tabs">
          {statusFilters.map((filter) => (
            <button key={filter.value} type="button" className={status === filter.value ? "active" : ""} onClick={() => setStatus(filter.value)}>
              {filter.label} <span style={{ opacity: 0.55, marginLeft: 4 }}>{counts[filter.value]}</span>
            </button>
          ))}
        </div>
        <label className="admin-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar item..." aria-label="Buscar item" /></label>
      </div>

      <div className="admin-table-wrap">
        {filtered.length > 0 ? (
          <table className="admin-table">
            <thead><tr><th>Item</th><th>Categoria</th><th>Versão</th><th>Status</th><th style={{ textAlign: "right" }}>Ações</th></tr></thead>
            <tbody>
              {filtered.map((item) => {
                const Icon = categoryIcons[item.category];
                return (
                  <tr key={item.id}>
                    <td>
                      <div className="table-item">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img className="table-thumb" src={item.coverImage || CATEGORY_META[item.category].cover} alt="" onError={(event) => { event.currentTarget.src = CATEGORY_META[item.category].cover; }} />
                        <div><strong>{item.title}</strong><span>{item.source === "github" ? "Encontrado pelo robô" : "Cadastro manual"}{item.isDemo ? " · Demo" : ""}</span></div>
                      </div>
                    </td>
                    <td><span className="table-category"><Icon size={13} /> {CATEGORY_META[item.category].label}</span></td>
                    <td style={{ color: "var(--muted)" }}>{item.version}</td>
                    <td><span className="status-badge" style={{ color: STATUS_META[item.status].color, background: `${STATUS_META[item.status].color}12`, border: `1px solid ${STATUS_META[item.status].color}25` }}>{STATUS_META[item.status].label}</span></td>
                    <td>
                      <div className="table-actions">
                        {item.sourceUrl && <a className="table-action" href={item.sourceUrl} target="_blank" rel="noreferrer" title="Abrir fonte"><ExternalLink size={13} /></a>}
                        {item.status !== "published" && <button type="button" className="table-action publish" onClick={() => onStatus(item, "published")} title="Aprovar e publicar"><Check size={14} /></button>}
                        <button type="button" className="table-action" onClick={() => onEdit(item)} title="Editar"><Pencil size={13} /></button>
                        <button type="button" className="table-action delete" onClick={() => onDelete(item)} title="Excluir"><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="table-empty"><PackageSearch size={32} /><strong>Nenhum item encontrado</strong><p>{query ? "Tente outra busca." : "Cadastre um novo item para começar."}</p>{!query && <button type="button" className="button button-primary button-sm" onClick={onNew} style={{ marginTop: 15 }}><FolderPlus size={14} /> Cadastrar item</button>}</div>
        )}
      </div>
    </>
  );
}
