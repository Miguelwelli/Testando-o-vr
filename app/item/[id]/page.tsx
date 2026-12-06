import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Download,
  ExternalLink,
  Gamepad2,
  HardDrive,
  Info,
  Palette,
  ShieldCheck,
  Sparkles,
  Tag,
  Wrench,
} from "lucide-react";
import { DetailImage } from "@/components/detail-image";
import { DownloadButton } from "@/components/download-button";
import { ItemCard } from "@/components/item-card";
import { PublicHeader } from "@/components/public-header";
import { SiteFooter } from "@/components/site-footer";
import { getItemById, getPublishedItems } from "@/lib/store";
import { CATEGORY_META } from "@/lib/types";

export const dynamic = "force-dynamic";

const icons = { games: Gamepad2, themes: Palette, homebrew: Wrench };

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const item = await getItemById(id);
  if (!item || item.status !== "published") return { title: "Item não encontrado" };
  return { title: item.title, description: item.description.slice(0, 160) };
}

export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await getItemById(id);
  if (!item || item.status !== "published") notFound();
  const allItems = await getPublishedItems();
  const related = allItems.filter((entry) => entry.category === item.category && entry.id !== item.id).slice(0, 3);
  const Icon = icons[item.category];

  return (
    <>
      <PublicHeader />
      <main className="detail-page">
        <div className="container">
          <div className="breadcrumbs">
            <Link href="/"><ArrowLeft size={14} /> Início</Link>
            <span>/</span>
            <Link href={`/?category=${item.category}#catalogo`}>{CATEGORY_META[item.category].label}</Link>
            <span>/</span>
            <strong>{item.title}</strong>
          </div>

          <section className="detail-hero">
            <div className="detail-cover-wrap">
              <div className="detail-cover">
                <DetailImage item={item} />
                <div className="detail-cover-overlay" />
                <span className="detail-category" style={{ "--badge-color": CATEGORY_META[item.category].color } as React.CSSProperties}>
                  <Icon size={14} /> {CATEGORY_META[item.category].label}
                </span>
                {item.featured && <span className="detail-featured"><Sparkles size={12} /> Destaque</span>}
              </div>
            </div>

            <div className="detail-info">
              <div className="detail-title-top">
                <span className="platform-pill"><Gamepad2 size={13} /> {item.platform}</span>
                {item.isDemo && <span className="demo-badge">Item demonstrativo</span>}
              </div>
              <h1>{item.title}</h1>
              <p className="detail-subtitle">{item.subtitle}</p>
              <div className="detail-tags">
                {item.tags.map((tag) => <span key={tag}><Tag size={11} /> {tag}</span>)}
              </div>
              <p className="detail-description">{item.description}</p>

              <div className="detail-actions">
                {item.downloadUrl ? (
                  <DownloadButton id={item.id} url={item.downloadUrl} />
                ) : (
                  <button type="button" className="button button-primary" disabled><Download size={18} /> Download em preparação</button>
                )}
                {item.sourceUrl && (
                  <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="button button-secondary">
                    <ExternalLink size={17} /> Ver fonte oficial
                  </a>
                )}
              </div>
              {item.isDemo && (
                <div className="demo-notice"><Info size={17} /><span>Este é um item de exemplo. O administrador pode substituí-lo por um título real no painel.</span></div>
              )}
              <div className="detail-trust"><ShieldCheck size={15} /> Links externos · Não hospedamos arquivos · Use conteúdo legal</div>
            </div>
          </section>

          <section className="detail-lower">
            <div className="detail-main-panel">
              <h2>Sobre este item</h2>
              <p>{item.description}</p>
              <div className="install-note">
                <CheckCircle2 size={20} />
                <div><strong>Antes de instalar</strong><p>Verifique a compatibilidade com o modelo e a firmware do seu console. Faça backup dos dados importantes e siga as instruções da fonte oficial.</p></div>
              </div>
            </div>
            <aside className="detail-specs">
              <h2>Informações</h2>
              <dl>
                <div><dt><Gamepad2 size={15} /> Plataforma</dt><dd>{item.platform}</dd></div>
                <div><dt><Sparkles size={15} /> Versão</dt><dd>{item.version}</dd></div>
                <div><dt><HardDrive size={15} /> Tamanho</dt><dd>{item.size}</dd></div>
                <div><dt><Download size={15} /> Downloads</dt><dd>{item.downloads}</dd></div>
                <div><dt><CalendarDays size={15} /> Atualizado</dt><dd>{new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" }).format(new Date(item.updatedAt))}</dd></div>
              </dl>
            </aside>
          </section>

          {related.length > 0 && (
            <section className="related-section section-sm">
              <div className="section-heading inline">
                <div><span className="eyebrow">Continue explorando</span><h2>Você também pode gostar</h2></div>
                <Link href={`/?category=${item.category}#catalogo`} className="text-link">Ver categoria <ArrowRight size={16} /></Link>
              </div>
              <div className="items-grid related-grid">{related.map((entry) => <ItemCard key={entry.id} item={entry} compact />)}</div>
            </section>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
