"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Bot,
  ExternalLink,
  Gamepad2,
  LayoutDashboard,
  Library,
  Loader2,
  LogOut,
  Menu,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { AdminCatalog } from "./admin-catalog";
import { AdminLogin } from "./admin-login";
import { AdminOverview } from "./admin-overview";
import { ItemFormModal } from "./item-form-modal";
import { RobotPanel } from "./robot-panel";
import type { CatalogItem, ItemInput, ItemStatus, StoreData } from "@/lib/types";

type Tab = "overview" | "catalog" | "robot";

const tabs: { value: Tab; label: string; icon: typeof LayoutDashboard }[] = [
  { value: "overview", label: "Visão geral", icon: LayoutDashboard },
  { value: "catalog", label: "Catálogo", icon: Library },
  { value: "robot", label: "Robô de descoberta", icon: Bot },
];

async function parseResponse(response: Response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Não foi possível concluir a solicitação.");
  return data;
}

export function AdminApp({ showDemoHint }: { showDemoHint: boolean }) {
  const [session, setSession] = useState<"loading" | "anonymous" | "authenticated">("loading");
  const [loginLoading, setLoginLoading] = useState(false);
  const [data, setData] = useState<StoreData | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [editor, setEditor] = useState<CatalogItem | "new" | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CatalogItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [running, setRunning] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const notify = useCallback((message: string, type: "success" | "error" = "success") => setToast({ message, type }), []);

  const loadData = useCallback(async () => {
    const response = await fetch("/api/admin/session", { cache: "no-store" });
    if (response.status === 401) {
      setSession("anonymous");
      setData(null);
      return;
    }
    const store = await parseResponse(response);
    setData(store as StoreData);
    setSession("authenticated");
  }, []);

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      try {
        const response = await fetch("/api/auth/session", { cache: "no-store" });
        const result = await response.json();
        if (!active) return;
        if (result.authenticated) {
          await loadData();
        } else {
          setSession("anonymous");
        }
      } catch {
        if (active) setSession("anonymous");
      }
    }
    void bootstrap();
    return () => { active = false; };
  }, [loadData]);

  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timeout);
  }, [toast]);

  async function login(password: string) {
    setLoginLoading(true);
    try {
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      await parseResponse(response);
      await loadData();
    } finally {
      setLoginLoading(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setSession("anonymous");
    setData(null);
    setTab("overview");
  }

  async function saveItem(input: ItemInput, id?: string) {
    const response = await fetch(id ? `/api/admin/items/${id}` : "/api/admin/items", {
      method: id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    await parseResponse(response);
    await loadData();
    setEditor(null);
    notify(id ? "Item atualizado com sucesso." : "Item cadastrado com sucesso.");
  }

  async function changeStatus(item: CatalogItem, status: ItemStatus) {
    try {
      const response = await fetch(`/api/admin/items/${item.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      await parseResponse(response);
      await loadData();
      notify(status === "published" ? `"${item.title}" foi publicado no catálogo.` : `Status de "${item.title}" atualizado.`);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao atualizar status.", "error");
    }
  }

  async function removeItem() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/items/${deleteTarget.id}`, { method: "DELETE" });
      await parseResponse(response);
      await loadData();
      setDeleteTarget(null);
      notify("Item excluído do catálogo.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao excluir item.", "error");
    } finally {
      setDeleting(false);
    }
  }

  async function runRobot() {
    setRunning(true);
    try {
      const response = await fetch("/api/admin/discovery", { method: "POST" });
      const result = await parseResponse(response);
      await loadData();
      notify(result.run.message, result.run.status === "error" ? "error" : "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao executar o robô.", "error");
    } finally {
      setRunning(false);
    }
  }

  async function updateSettings(settings: { discoveryEnabled?: boolean; discoveryIntervalHours?: number }) {
    try {
      const response = await fetch("/api/admin/discovery/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
      const result = await parseResponse(response);
      setData((current) => current ? { ...current, settings: result.settings } : current);
      notify("Configuração do robô atualizada.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao atualizar configuração.", "error");
    }
  }

  if (session === "loading") {
    return <main className="admin-loading"><span className="loading-spinner" /><span>Carregando painel...</span></main>;
  }

  if (session === "anonymous") {
    return <AdminLogin onLogin={login} loading={loginLoading} showDemoHint={showDemoHint} />;
  }

  if (!data) {
    return <main className="admin-loading"><span className="loading-spinner" /><span>Carregando catálogo...</span></main>;
  }

  const pendingCount = data.items.filter((item) => item.status === "pending").length;
  const currentTab = tabs.find((item) => item.value === tab)!;

  function renderTab() {
    if (tab === "catalog") {
      return <AdminCatalog items={data!.items} onNew={() => setEditor("new")} onEdit={setEditor} onStatus={changeStatus} onDelete={setDeleteTarget} />;
    }
    if (tab === "robot") {
      return <RobotPanel data={data!} running={running} onRun={runRobot} onSettings={updateSettings} onEdit={setEditor} onStatus={changeStatus} />;
    }
    return <AdminOverview data={data!} onNew={() => setEditor("new")} onRun={runRobot} onOpenCatalog={() => setTab("catalog")} onOpenRobot={() => setTab("robot")} running={running} />;
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/" className="brand"><span className="brand-mark"><Gamepad2 size={21} /></span><span className="brand-text">NEXUS<span>PS4</span></span></Link>
        <nav className="admin-nav" aria-label="Menu do painel">
          {tabs.map((item) => {
            const Icon = item.icon;
            return <button key={item.value} type="button" className={tab === item.value ? "active" : ""} onClick={() => setTab(item.value)}><Icon size={17} />{item.label}{item.value === "robot" && pendingCount > 0 && <span className="nav-count">{pendingCount}</span>}</button>;
          })}
        </nav>
        <div className="sidebar-robot-card">
          <div className="sidebar-robot-title"><Bot size={15} /> Robô de descoberta</div>
          <p>{data.settings.discoveryEnabled ? `Ativo. Intervalo preferido: ${data.settings.discoveryIntervalHours}h.` : "Desativado. Execute buscas manuais quando quiser."}</p>
          <div className={`sidebar-robot-status ${data.settings.discoveryEnabled ? "" : "off"}`}><span />{data.settings.discoveryEnabled ? "Funcionando" : "Pausado"}</div>
        </div>
        <div className="sidebar-bottom">
          <div className="sidebar-user"><span className="sidebar-avatar"><ShieldCheck size={17} /></span><div><strong>Administrador</strong><span>Acesso completo</span></div></div>
          <div className="sidebar-bottom-actions"><Link href="/"><ExternalLink size={13} /> Ver site</Link><button type="button" onClick={logout}><LogOut size={13} /> Sair</button></div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <Link href="/" className="brand"><span className="brand-mark"><Gamepad2 size={19} /></span><span className="brand-text">NEXUS<span>PS4</span></span></Link>
          <div style={{ display: "flex", gap: 7 }}><Link href="/" className="icon-button" aria-label="Ver site"><ExternalLink size={16} /></Link><button type="button" className="icon-button" onClick={logout} aria-label="Sair"><LogOut size={16} /></button></div>
        </header>
        <nav className="admin-mobile-nav" aria-label="Menu móvel do painel">
          {tabs.map((item) => { const Icon = item.icon; return <button key={item.value} type="button" className={tab === item.value ? "active" : ""} onClick={() => setTab(item.value)}><Icon size={14} />{item.label}{item.value === "robot" && pendingCount > 0 && <span>({pendingCount})</span>}</button>; })}
        </nav>

        <main className="admin-content">
          <div className="admin-page-header">
            <div>
              <span className="eyebrow"><currentTab.icon size={13} /> Painel administrativo</span>
              <h1>{tab === "overview" ? "Visão geral" : tab === "catalog" ? "Gerenciar catálogo" : "Robô de descoberta"}</h1>
              <p>{tab === "overview" ? "Acompanhe os números e as novidades do seu catálogo." : tab === "catalog" ? "Cadastre, edite e publique jogos, temas e homebrews." : "Revise os projetos encontrados automaticamente na internet."}</p>
            </div>
            <div className="admin-header-actions">
              {tab === "robot" && <button type="button" className="button button-secondary" onClick={runRobot} disabled={running}>{running ? <Loader2 size={16} className="loading-spinner" /> : <Bot size={16} />} Buscar agora</button>}
              <button type="button" className="button button-primary" onClick={() => setEditor("new")}><Plus size={17} /> Novo item</button>
            </div>
          </div>
          {renderTab()}
        </main>
      </div>

      {editor && <ItemFormModal item={editor === "new" ? undefined : editor} onClose={() => setEditor(null)} onSave={saveItem} />}

      {deleteTarget && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !deleting) setDeleteTarget(null); }}>
          <div className="modal confirm-modal" role="dialog" aria-modal="true" aria-labelledby="delete-title">
            <span className="confirm-icon"><Trash2 size={23} /></span>
            <h2 id="delete-title">Excluir este item?</h2>
            <p>“{deleteTarget.title}” será removido do catálogo e da fila do robô. Esta ação não pode ser desfeita.</p>
            <div className="confirm-actions"><button type="button" className="button button-secondary" onClick={() => setDeleteTarget(null)} disabled={deleting}>Cancelar</button><button type="button" className="button button-danger" onClick={removeItem} disabled={deleting}>{deleting ? <Loader2 size={15} className="loading-spinner" /> : <Trash2 size={15} />} Excluir item</button></div>
          </div>
        </div>
      )}

      {toast && <div className={`toast ${toast.type}`}>{toast.type === "success" ? <ShieldCheck size={17} /> : <X size={17} />}<span>{toast.message}</span><button type="button" onClick={() => setToast(null)} style={{ marginLeft: "auto", border: 0, background: "transparent", color: "inherit", display: "flex", padding: 2 }} aria-label="Fechar aviso"><X size={14} /></button></div>}
    </div>
  );
}
