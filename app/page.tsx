import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Download,
  Gamepad2,
  Layers3,
  Palette,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { CatalogClient } from "@/components/catalog-client";
import { PublicHeader } from "@/components/public-header";
import { SiteFooter } from "@/components/site-footer";
import { getPublishedItems } from "@/lib/store";
import { CATEGORY_META, type Category } from "@/lib/types";

export const dynamic = "force-dynamic";

const categories = [
  { value: "games" as Category, icon: Gamepad2, title: "Jogos PS4", text: "Títulos e experiências para jogar", accent: "violet" },
  { value: "themes" as Category, icon: Palette, title: "Temas", text: "Um menu com a sua cara", accent: "cyan" },
  { value: "homebrew" as Category, icon: Wrench, title: "Homebrews", text: "Ferramentas da comunidade", accent: "green" },
];

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const [items, params] = await Promise.all([getPublishedItems(), searchParams]);
  const validCategory = params.category && params.category in CATEGORY_META ? (params.category as Category) : "all";
  const counts = {
    games: items.filter((item) => item.category === "games").length,
    themes: items.filter((item) => item.category === "themes").length,
    homebrew: items.filter((item) => item.category === "homebrew").length,
  };
  const featured = items.find((item) => item.featured) ?? items[0];

  return (
    <>
      <PublicHeader />
      <main>
        <section className="hero">
          <div className="hero-image">
            <Image src="/images/hero-ps4.jpg" alt="Controle gamer com iluminação violeta e ciano" fill priority sizes="100vw" />
          </div>
          <div className="hero-overlay" />
          <div className="container hero-inner">
            <div className="hero-copy">
              <span className="hero-badge"><span className="pulse-dot" /> Catálogo da comunidade PS4</span>
              <h1>Seu universo PS4.<br /><span className="gradient-text">Em um só lugar.</span></h1>
              <p>Jogos, temas e homebrews organizados por categoria. Encontre, baixe e acompanhe tudo em uma experiência rápida, moderna e feita para o seu console.</p>
              <div className="hero-actions">
                <Link href="#catalogo" className="button button-primary">Explorar catálogo <ArrowRight size={18} /></Link>
                <Link href="/admin" className="button button-ghost"><ShieldCheck size={18} /> Acessar painel</Link>
              </div>
              <div className="hero-stats">
                <div><strong>{items.length}</strong><span>itens no catálogo</span></div>
                <div><strong>3</strong><span>categorias</span></div>
                <div><strong><Bot size={18} /></strong><span>descoberta automática</span></div>
              </div>
            </div>

            {featured && (
              <Link href={`/item/${featured.id}`} className="hero-feature">
                <div className="hero-feature-glow" />
                <div className="hero-feature-top">
                  <span><Sparkles size={13} /> Em destaque</span>
                  <span className="hero-feature-platform">{featured.platform}</span>
                </div>
                <div className="hero-feature-content">
                  <span className="hero-feature-category">{CATEGORY_META[featured.category].label}</span>
                  <h2>{featured.title}</h2>
                  <p>{featured.subtitle}</p>
                </div>
                <div className="hero-feature-bottom">
                  <span><Download size={14} /> {featured.size}</span>
                  <span className="hero-feature-arrow"><ArrowRight size={18} /></span>
                </div>
              </Link>
            )}
          </div>
          <div className="hero-scroll"><span /> role para descobrir</div>
        </section>

        <section className="category-section section-sm">
          <div className="container">
            <div className="category-grid">
              {categories.map((category) => {
                const Icon = category.icon;
                return (
                  <Link key={category.value} href={`/?category=${category.value}#catalogo`} className={`category-card ${category.accent}`}>
                    <span className="category-icon"><Icon size={24} /></span>
                    <div><h3>{category.title}</h3><p>{category.text}</p></div>
                    <span className="category-number">{counts[category.value].toString().padStart(2, "0")}</span>
                    <ArrowRight className="category-arrow" size={18} />
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        <CatalogClient items={items} initialCategory={validCategory} initialQuery={params.q?.slice(0, 120) ?? ""} />

        <section id="como-funciona" className="how-section section">
          <div className="container">
            <div className="section-heading centered">
              <span className="eyebrow"><Layers3 size={14} /> Simples do início ao download</span>
              <h2>Um catálogo que <span className="gradient-text">trabalha por você</span></h2>
              <p>O robô encontra projetos públicos, você revisa e publica com um clique.</p>
            </div>
            <div className="steps-grid">
              <div className="step-card">
                <span className="step-number">01</span>
                <span className="step-icon"><Bot size={24} /></span>
                <h3>Descoberta automática</h3>
                <p>O robô consulta fontes públicas e reúne novos projetos de PS4 em uma fila organizada.</p>
              </div>
              <div className="step-card">
                <span className="step-number">02</span>
                <span className="step-icon"><Search size={24} /></span>
                <h3>Você revisa</h3>
                <p>Confira título, categoria, descrição e links. Edite o que precisar antes de liberar.</p>
              </div>
              <div className="step-card">
                <span className="step-number">03</span>
                <span className="step-icon"><CheckCircle2 size={24} /></span>
                <h3>Publicação em um clique</h3>
                <p>Ao aprovar, o item entra no catálogo e fica disponível para a comunidade imediatamente.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="container admin-cta-section">
          <div className="admin-cta">
            <div className="admin-cta-icon"><ShieldCheck size={30} /></div>
            <div>
              <span className="eyebrow">Área do administrador</span>
              <h2>Gerencie seu catálogo sem complicação.</h2>
              <p>Cadastre jogos, temas e homebrews, adicione links de download e controle as descobertas do robô.</p>
            </div>
            <Link href="/admin" className="button button-primary">Abrir painel <ArrowRight size={18} /></Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
