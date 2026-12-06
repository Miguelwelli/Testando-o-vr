"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Download, Gamepad2, Palette, Sparkles, Wrench } from "lucide-react";
import { CATEGORY_META, type CatalogItem, type Category } from "@/lib/types";

const categoryIcons = { games: Gamepad2, themes: Palette, homebrew: Wrench };

export function ItemCard({ item, compact = false }: { item: CatalogItem; compact?: boolean }) {
  const [image, setImage] = useState(item.coverImage || CATEGORY_META[item.category].cover);
  const Icon = categoryIcons[item.category];

  return (
    <article className={`item-card ${compact ? "compact" : ""}`}>
      <Link href={`/item/${item.id}`} className="item-cover-link" aria-label={`Ver ${item.title}`}>
        <div className="item-cover">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt={`Capa de ${item.title}`} loading="lazy" onError={() => setImage(CATEGORY_META[item.category].cover)} />
          <div className="cover-shade" />
          <span className="category-badge" style={{ "--badge-color": CATEGORY_META[item.category].color } as React.CSSProperties}>
            <Icon size={12} /> {CATEGORY_META[item.category].singular}
          </span>
          {item.featured && <span className="featured-badge"><Sparkles size={11} /> Destaque</span>}
          {item.isDemo && <span className="demo-badge">Demo</span>}
          <span className="cover-open"><ArrowUpRight size={20} /></span>
        </div>
      </Link>
      <div className="item-card-body">
        <div className="item-title-row">
          <Link href={`/item/${item.id}`}><h3>{item.title}</h3></Link>
          {item.version && <span className="version-pill">{item.version}</span>}
        </div>
        <p>{item.subtitle || item.description}</p>
        <div className="item-card-footer">
          <span><Download size={13} /> {item.size || "—"}</span>
          <Link href={`/item/${item.id}`} className="text-link">Ver detalhes <ArrowUpRight size={14} /></Link>
        </div>
      </div>
    </article>
  );
}
