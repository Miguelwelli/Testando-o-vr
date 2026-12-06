"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Gamepad2, Menu, Search, ShieldCheck, X } from "lucide-react";

export function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();
  const pathname = usePathname();

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    const term = query.trim();
    router.push(term ? `/?q=${encodeURIComponent(term)}#catalogo` : "/#catalogo");
    setSearchOpen(false);
    setMenuOpen(false);
  }

  const nav = [
    { href: "/#catalogo", label: "Catálogo" },
    { href: "/?category=games#catalogo", label: "Jogos" },
    { href: "/?category=themes#catalogo", label: "Temas" },
    { href: "/?category=homebrew#catalogo", label: "Homebrews" },
  ];

  return (
    <header className="site-header">
      <div className="header-inner container">
        <Link href="/" className="brand" aria-label="Nexus PS4 — início" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark"><Gamepad2 size={22} strokeWidth={2.2} /></span>
          <span className="brand-text">NEXUS<span>PS4</span></span>
        </Link>

        <nav className="desktop-nav" aria-label="Navegação principal">
          {nav.map((item) => (
            <Link key={item.label} href={item.href} className={pathname === item.href ? "active" : ""}>{item.label}</Link>
          ))}
        </nav>

        <div className="header-actions">
          <button className="icon-button header-search" type="button" onClick={() => setSearchOpen((value) => !value)} aria-label="Buscar no catálogo">
            <Search size={19} />
          </button>
          <Link href="/admin" className="admin-link">
            <ShieldCheck size={17} />
            <span>Painel</span>
          </Link>
          <button className="icon-button mobile-menu-button" type="button" onClick={() => setMenuOpen((value) => !value)} aria-label="Abrir menu">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <form className="header-search-bar container" onSubmit={submitSearch}>
          <Search size={18} />
          <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar jogo, tema ou homebrew..." aria-label="Buscar" />
          <button type="submit">Buscar</button>
        </form>
      )}

      {menuOpen && (
        <nav className="mobile-nav" aria-label="Navegação móvel">
          {nav.map((item) => (
            <Link key={item.label} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</Link>
          ))}
          <Link href="/admin" onClick={() => setMenuOpen(false)}><ShieldCheck size={17} /> Painel administrativo</Link>
        </nav>
      )}
    </header>
  );
}
