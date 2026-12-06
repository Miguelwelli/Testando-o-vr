import Link from "next/link";
import { ArrowLeft, Gamepad2 } from "lucide-react";

export default function NotFound() {
  return (
    <main className="not-found-page">
      <span className="not-found-icon"><Gamepad2 size={38} /></span>
      <span className="eyebrow">Erro 404</span>
      <h1>Este item saiu do jogo.</h1>
      <p>O link pode ter mudado ou o conteúdo não está mais disponível no catálogo.</p>
      <Link href="/" className="button button-primary"><ArrowLeft size={17} /> Voltar ao início</Link>
    </main>
  );
}
