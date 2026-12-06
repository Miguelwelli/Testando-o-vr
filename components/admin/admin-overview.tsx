"use client";

import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock3,
  Download,
  FolderPlus,
  LayoutList,
  Loader2,
  PackageCheck,
  Sparkles,
} from "lucide-react";
import { CATEGORY_META, STATUS_META, type StoreData } from "@/lib/types";

export function AdminOverview({
  data,
  onNew,
  onRun,
  onOpenCatalog,
  onOpenRobot,
  running,
}: {
  data: StoreData;
  onNew: () => void;
  onRun: () => void;
  onOpenCatalog: () => void;
  onOpenRobot: () => void;
  running: boolean;
}) {
  const published = data.items.filter((item) => item.status === "published").length;
  const pending = data.items.filter((item) => item.status === "pending").length;
  const downloads = data.items.reduce((total, item) => total + item.downloads, 0);
  const recent = [...data.items].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 5);
  const lastRun = data.discoveryRuns[0];
  const stats = [
    { label: "Total de itens", value: data.items.length, icon: LayoutList, color: "#8b5cf6", foot: "em todas as categorias" },
    { label: "Publicados", value: published, icon: PackageCheck, color: "#34d399", foot: "visíveis no catálogo" },
    { label: "Aguardando", value: pending, icon: Clock3, color: "#fbbf24", foot: "precisam de revisão" },
    { label: "Downloads", value: downloads, icon: Download, color: "#22d3ee", foot: "cliques registrados" },
  ];

  return (
    <>
      <div className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div className="stat-card" key={stat.label} style={{ "--stat-color": stat.color } as React.CSSProperties}>
              <div className="stat-top"><span className="stat-icon"><Icon size={18} /></span><span>{stat.label}</span></div>
              <div className="stat-value">{stat.value}</div>
              <div className="stat-foot">{stat.foot}</div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-header">
            <div><h2>Itens recentes</h2><p>Últimas atualizações do seu catálogo</p></div>
            <button type="button" className="text-link" onClick={onOpenCatalog} style={{ border: 0, background: "transparent" }}>Ver todos <ArrowRight size={13} /></button>
          </div>
          <div className="recent-list">
            {recent.length > 0 ? recent.map((item) => (
              <div className="recent-row" key={item.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="recent-thumb" src={item.coverImage || CATEGORY_META[item.category].cover} alt="" onError={(event) => { event.currentTarget.src = CATEGORY_META[item.category].cover; }} />
                <div className="recent-info"><strong>{item.title}</strong><span>{CATEGORY_META[item.category].label} · Atualizado em {new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" }).format(new Date(item.updatedAt))}</span></div>
                <span className="status-badge" style={{ color: STATUS_META[item.status].color, background: `${STATUS_META[item.status].color}12`, border: `1px solid ${STATUS_META[item.status].color}25` }}>{STATUS_META[item.status].label}</span>
              </div>
            )) : <div className="table-empty"><FolderPlus size={28} /><strong>Seu catálogo está vazio</strong><p>Cadastre o primeiro item para começar.</p></div>}
          </div>
        </section>

        <div>
          <section className="robot-overview">
            <span className="robot-overview-icon"><Bot size={24} /></span>
            <h3>Robô de descoberta</h3>
            <p>O robô procura projetos públicos no GitHub e envia novidades para sua fila de aprovação.</p>
            <div className="robot-metrics">
              <div className="robot-metric"><strong>{pending}</strong><span>Na fila</span></div>
              <div className="robot-metric"><strong>{lastRun?.added ?? 0}</strong><span>Na última busca</span></div>
            </div>
            <button type="button" className="button button-primary" onClick={onRun} disabled={running}>
              {running ? <><Loader2 size={16} className="loading-spinner" /> Buscando...</> : <><Sparkles size={16} /> Executar busca agora</>}
            </button>
          </section>
          <div className="quick-actions">
            <button type="button" className="quick-action" onClick={onNew}><FolderPlus size={18} /> Novo item</button>
            <button type="button" className="quick-action" onClick={onOpenRobot}><Bot size={18} /> Fila do robô</button>
          </div>
        </div>
      </div>

      <section className="panel" style={{ marginTop: 20 }}>
        <div className="panel-header"><div><h2>Status da automação</h2><p>Configuração atual do worker de descoberta</p></div><CheckCircle2 size={18} color={data.settings.discoveryEnabled ? "var(--green)" : "var(--muted-2)"} /></div>
        <div className="panel-body" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18, flexWrap: "wrap" }}>
          <div style={{ color: "var(--muted)", fontSize: 11 }}>
            {data.settings.discoveryEnabled ? `Ativa · intervalo preferido de ${data.settings.discoveryIntervalHours}h` : "Desativada · apenas buscas manuais"}
            {lastRun && <span style={{ display: "block", color: "var(--muted-2)", fontSize: 9, marginTop: 4 }}>Última execução: {new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(lastRun.finishedAt))}</span>}
          </div>
          <Link href="/admin" className="button button-secondary button-sm" onClick={(event) => { event.preventDefault(); onOpenRobot(); }}>Gerenciar automação <ArrowRight size={14} /></Link>
        </div>
      </section>
    </>
  );
}
