import Link from "next/link";
import { Gamepad2, Github, ShieldCheck } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Link href="/" className="brand footer-brand">
            <span className="brand-mark"><Gamepad2 size={20} /></span>
            <span className="brand-text">NEXUS<span>PS4</span></span>
          </Link>
          <p>Um ponto de encontro para a comunidade PlayStation 4. Catálogo organizado, simples e feito para o seu console.</p>
        </div>
        <div className="footer-links">
          <strong>Explorar</strong>
          <Link href="/?category=games#catalogo">Jogos PS4</Link>
          <Link href="/?category=themes#catalogo">Temas</Link>
          <Link href="/?category=homebrew#catalogo">Homebrews</Link>
        </div>
        <div className="footer-links">
          <strong>Comunidade</strong>
          <Link href="/admin">Painel administrativo</Link>
          <a href="https://github.com/topics/ps4" target="_blank" rel="noreferrer"><Github size={14} /> Projetos no GitHub</a>
          <Link href="/#como-funciona"><ShieldCheck size={14} /> Como funciona</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Nexus PS4. Projeto comunitário.</span>
        <span>Não hospedamos arquivos. Use apenas conteúdo legal e ao qual você tem direito.</span>
      </div>
    </footer>
  );
}
