"use client";

import { Bot, Check, Clock3, ExternalLink, Github, Loader2, Pencil, Play, Sparkles, X } from "lucide-react";
import { CATEGORY_META, type CatalogItem, type ItemStatus, type StoreData } from "@/lib/types";

const sources = [
  { label: "PS4 Homebrew", query: "ps4 homebrew", category: "Homebrews" },
  { label: "PS4 Themes", query: "ps4 theme", category: "Temas" },
  { label: "PS4 Open Source Games", query: "ps4 game open source", category: "Jogos" },
];

export function RobotPanel({
  data,
  running,
  onRun,
  onSettings,
  onEdit,
  onStatus,
}: {
  data: StoreData;
  running: boolean;
  onRun: () => void;
  onSettings: (settings: { discoveryEnabled?: boolean; discoveryIntervalHours?: number }) => void;
  onEdit: (item: CatalogItem) => void;
  onStatus: (item: CatalogItem, status: ItemStatus) => void;
}) {
  const pending = data.items.filter((item) => item.status === "pending").sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <>
      <section className="robot-hero">
        <div className="robot-hero-main">
          <span className="robot-hero-icon"><Bot size={28} /></span>
          <div><h2>Robô de descoberta</h2><p>O robô consulta projetos públicos no GitHub, evita duplicados e coloca os achados na fila abaixo. Nada é publicado sem a sua aprovação.</p></div>
        </div>
        <div className="robot-hero-actions">
          <button type="button" className="button button-primary" onClick={onRun} disabled={running}>
            {running ? <><Loader2 size={16} className="loading-spinner" /> Consultando fontes...</> : <><Play size={16} /> Buscar agora</>}
          </button>
        </div>
      </section>

      <div className="robot-layout">
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <section className="panel">
            <div className="panel-header">
              <div><h2>Fila de aprovação</h2><p>{pending.length} {pending.length === 1 ? "item aguardando" : "itens aguardando"} revisão</p></div>
              <span className="status-badge" style={{ color: "var(--yellow)", background: "rgba(251,191,36,.08)", border: "1px solid rgba(251,191,36,.2)" }}><Clock3 size={10} /> Pendentes</span>
            </div>
            {pending.length > 0 ? (
              <div className="queue-list">
                {pending.map((item) => (
                  <div className="queue-item" key={item.id}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="queue-thumb" src={item.coverImage || CATEGORY_META[item.category].cover} alt="" onError={(event) => { event.currentTarget.src = CATEGORY_META[item.category].cover; }} />
                    <div className="queue-info">
                      <div className="queue-title-row"><strong>{item.title}</strong><span className="category-badge" style={{ position: "static", color: CATEGORY_META[item.category].color, background: "transparent", border: 0, padding: 0, fontSize: 8 }}>{CATEGORY_META[item.category].label}</span></div>
                      <p>{item.description}</p>
                      <div className="queue-meta">
                        <span>{new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(item.createdAt))}</span>
                        {item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noreferrer"><ExternalLink size={10} /> Ver fonte</a>}
                      </div>
                    </div>
                    <div className="queue-actions">
                      <button type="button" className="button button-primary" onClick={() => onStatus(item, "published")}><Check size={12} /> Aprovar e publicar</button>
                      <button type="button" className="button button-secondary" onClick={() => onEdit(item)}><Pencil size={12} /> Revisar</button>
                      <button type="button" className="button button-danger" onClick={() => onStatus(item, "rejected")}><X size={12} /> Rejeitar</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="table-empty"><Sparkles size={30} /><strong>Fila limpa!</strong><p>O robô não encontrou novos itens para revisar.</p><button type="button" className="button button-secondary button-sm" onClick={onRun} disabled={running} style={{ marginTop: 14 }}><Bot size={14} /> Buscar novos projetos</button></div>
            )}
          </section>

          <section className="panel">
            <div className="panel-header"><div><h2>Histórico de buscas</h2><p>Últimas execuções do robô</p></div></div>
            <div className="panel-body">
              {data.discoveryRuns.length > 0 ? (
                <div className="history-list">
                  {data.discoveryRuns.slice(0, 6).map((run) => (
                    <div className="history-item" key={run.id}>
                      <span className={`history-dot ${run.status}`} />
                      <div className="history-info"><strong>{run.trigger === "manual" ? "Busca manual" : "Busca automática"} · {run.added} novo(s)</strong><p>{run.message}</p></div>
                      <span className="history-time">{new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(run.finishedAt))}</span>
                    </div>
                  ))}
                </div>
              ) : <p style={{ margin: 0, color: "var(--muted-2)", fontSize: 10 }}>Nenhuma busca executada ainda. Clique em “Buscar agora” para começar.</p>}
            </div>
          </section>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <section className="panel">
            <div className="panel-header"><div><h2>Configuração</h2><p>Controle da descoberta automática</p></div></div>
            <div className="panel-body">
              <div className="setting-row">
                <div><strong>Robô ativo</strong><p>Busca em segundo plano</p></div>
                <button type="button" className={`toggle ${data.settings.discoveryEnabled ? "on" : ""}`} onClick={() => onSettings({ discoveryEnabled: !data.settings.discoveryEnabled })} aria-label="Ativar ou desativar robô" aria-pressed={data.settings.discoveryEnabled} />
              </div>
              <div className="setting-row">
                <div><strong>Intervalo</strong><p>Preferência para o worker local</p></div>
                <select className="interval-select" value={data.settings.discoveryIntervalHours} onChange={(event) => onSettings({ discoveryIntervalHours: Number(event.target.value) })}>
                  <option value={1}>A cada 1 hora</option>
                  <option value={6}>A cada 6 horas</option>
                  <option value={12}>A cada 12 horas</option>
                  <option value={24}>A cada 24 horas</option>
                </select>
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-header"><div><h2>Fontes consultadas</h2><p>Projetos públicos no GitHub</p></div><Github size={17} color="var(--muted)" /></div>
            <div className="panel-body"><div className="source-list">
              {sources.map((source) => (
                <a key={source.query} className="source-item" href={`https://github.com/search?q=${encodeURIComponent(source.query)}&type=repositories`} target="_blank" rel="noreferrer">
                  <Github size={16} /><div><strong>{source.label}</strong><span>{source.category} · {source.query}</span></div><span className="source-live" />
                </a>
              ))}
            </div></div>
          </section>
        </div>
      </div>
    </>
  );
}
