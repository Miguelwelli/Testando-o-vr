"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, Bot, CheckCircle2, Eye, EyeOff, Gamepad2, Loader2, LockKeyhole, ShieldCheck, Sparkles } from "lucide-react";

export function AdminLogin({ onLogin, loading, showDemoHint }: { onLogin: (password: string) => Promise<void>; loading: boolean; showDemoHint: boolean }) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!password) {
      setError("Digite a senha do administrador.");
      return;
    }
    try {
      await onLogin(password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível entrar.");
    }
  }

  return (
    <main className="admin-login-page">
      <section className="login-visual">
        <Link href="/" className="brand">
          <span className="brand-mark"><Gamepad2 size={22} /></span>
          <span className="brand-text">NEXUS<span>PS4</span></span>
        </Link>
        <div className="login-visual-copy">
          <span className="hero-badge"><Sparkles size={12} /> Central de controle</span>
          <h1>Seu catálogo.<br /><span className="gradient-text">Suas regras.</span></h1>
          <p>Cadastre jogos, temas e homebrews, gerencie links de download e revise tudo o que o robô encontra na internet.</p>
          <div className="login-features">
            <span><CheckCircle2 size={13} /> Publicação em um clique</span>
            <span><Bot size={13} /> Descoberta automática</span>
            <span><ShieldCheck size={13} /> Acesso protegido</span>
          </div>
        </div>
        <span style={{ color: "var(--muted-2)", fontSize: 10 }}>Nexus PS4 · Painel administrativo</span>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <span className="login-card-icon"><LockKeyhole size={25} /></span>
          <h2>Bem-vindo de volta</h2>
          <p>Entre com a senha de administrador para gerenciar o catálogo.</p>
          <form onSubmit={submit}>
            <label htmlFor="admin-password">Senha do administrador</label>
            <div className="password-field">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Digite sua senha"
                autoComplete="current-password"
                autoFocus
              />
              <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {error && <div className="login-error">{error}</div>}
            <button type="submit" className="button button-primary" disabled={loading}>
              {loading ? <><Loader2 size={17} className="loading-spinner" /> Entrando...</> : <>Entrar no painel <ArrowLeft size={17} style={{ transform: "rotate(180deg)" }} /></>}
            </button>
          </form>
          <div className="login-hint">
            <ShieldCheck size={15} style={{ flexShrink: 0, marginTop: 2 }} />
            {showDemoHint ? (
              <span><strong>Acesso de demonstração:</strong> use a senha <code>admin123</code>. Em produção, defina a variável <code>ADMIN_PASSWORD</code> no ambiente.</span>
            ) : (
              <span>Este painel está protegido pela senha configurada no ambiente. Não compartilhe suas credenciais de acesso.</span>
            )}
          </div>
          <Link href="/" className="login-back"><ArrowLeft size={13} /> Voltar para o catálogo</Link>
        </div>
      </section>
    </main>
  );
}
