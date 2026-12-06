"use client";

import { FormEvent, useState } from "react";
import { Bot, Loader2, Save, X } from "lucide-react";
import { CATEGORY_META, type CatalogItem, type Category, type ItemInput, type ItemStatus } from "@/lib/types";

export function ItemFormModal({
  item,
  onClose,
  onSave,
}: {
  item?: CatalogItem;
  onClose: () => void;
  onSave: (input: ItemInput, id?: string) => Promise<void>;
}) {
  const [form, setForm] = useState<ItemInput>({
    title: item?.title ?? "",
    subtitle: item?.subtitle ?? "",
    category: item?.category ?? "games",
    description: item?.description ?? "",
    version: item?.version ?? "1.0",
    size: item?.size ?? "",
    platform: item?.platform ?? "PS4",
    coverImage: item?.coverImage ?? "",
    downloadUrl: item?.downloadUrl ?? "",
    sourceUrl: item?.sourceUrl ?? "",
    featured: item?.featured ?? false,
    status: item?.status ?? "draft",
    tags: item?.tags ?? [],
  });
  const [tags, setTags] = useState(item?.tags.join(", ") ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function update<K extends keyof ItemInput>(key: K, value: ItemInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!form.title.trim()) {
      setError("Informe o título do item.");
      return;
    }
    setSaving(true);
    try {
      await onSave({ ...form, tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean) }, item?.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar.");
      setSaving(false);
    }
  }

  const preview = form.coverImage || CATEGORY_META[form.category].cover;

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="item-form-title">
        <div className="modal-header">
          <div>
            <h2 id="item-form-title">{item ? "Editar item" : "Cadastrar novo item"}</h2>
            <p>{item ? "Atualize as informações e os links do catálogo." : "Adicione um jogo, tema ou homebrew ao catálogo."}</p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} disabled={saving} aria-label="Fechar"><X size={18} /></button>
        </div>
        <form className="modal-form" onSubmit={submit}>
          <div className="modal-body">
            {item?.source === "github" && (
              <div className="demo-notice" style={{ marginBottom: 18 }}><Bot size={16} /><span>Este item foi encontrado pelo robô. Revise os dados e o link antes de publicar.</span></div>
            )}
            {error && <div className="form-error">{error}</div>}
            <div className="form-grid">
              <div className="form-field full">
                <label htmlFor="title">Título <span>*</span></label>
                <input id="title" value={form.title} onChange={(event) => update("title", event.target.value)} placeholder="Ex.: Neon Drift" maxLength={140} required />
              </div>
              <div className="form-field full">
                <label htmlFor="subtitle">Subtítulo</label>
                <input id="subtitle" value={form.subtitle} onChange={(event) => update("subtitle", event.target.value)} placeholder="Uma frase curta para destaque" maxLength={180} />
              </div>
              <div className="form-field">
                <label htmlFor="category">Categoria</label>
                <select id="category" value={form.category} onChange={(event) => update("category", event.target.value as Category)}>
                  {Object.entries(CATEGORY_META).map(([value, meta]) => <option key={value} value={value}>{meta.label}</option>)}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="status">Status</label>
                <select id="status" value={form.status} onChange={(event) => update("status", event.target.value as ItemStatus)}>
                  <option value="published">Publicado</option>
                  <option value="pending">Aguardando revisão</option>
                  <option value="draft">Rascunho</option>
                  <option value="rejected">Rejeitado</option>
                </select>
              </div>
              <div className="form-field full">
                <label htmlFor="description">Descrição</label>
                <textarea id="description" value={form.description} onChange={(event) => update("description", event.target.value)} placeholder="Descreva o item, compatibilidade e instruções importantes..." maxLength={4000} />
              </div>
              <div className="form-field">
                <label htmlFor="version">Versão</label>
                <input id="version" value={form.version} onChange={(event) => update("version", event.target.value)} placeholder="1.0" maxLength={60} />
              </div>
              <div className="form-field">
                <label htmlFor="size">Tamanho</label>
                <input id="size" value={form.size} onChange={(event) => update("size", event.target.value)} placeholder="Ex.: 2.4 GB" maxLength={60} />
              </div>
              <div className="form-field">
                <label htmlFor="platform">Plataforma</label>
                <input id="platform" value={form.platform} onChange={(event) => update("platform", event.target.value)} placeholder="PS4" maxLength={60} />
              </div>
              <div className="form-field">
                <label htmlFor="tags">Tags</label>
                <input id="tags" value={tags} onChange={(event) => setTags(event.target.value)} placeholder="Corrida, Neon, Demo" />
                <small>Separe as tags por vírgulas.</small>
              </div>
              <div className="form-field full">
                <label htmlFor="coverImage">URL da capa</label>
                <input id="coverImage" value={form.coverImage} onChange={(event) => update("coverImage", event.target.value)} placeholder="https://... ou /images/capa.jpg" />
                <div className="cover-preview">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={preview} alt="Prévia da capa" onError={(event) => { event.currentTarget.src = CATEGORY_META[form.category].cover; }} />
                  <div><strong>Prévia da capa</strong><span>Se o campo estiver vazio, usaremos a arte padrão da categoria.</span></div>
                </div>
              </div>
              <div className="form-field full">
                <label htmlFor="downloadUrl">Link de download</label>
                <input id="downloadUrl" value={form.downloadUrl} onChange={(event) => update("downloadUrl", event.target.value)} placeholder="https://..." />
                <small>Use um link direto ou uma página oficial de download.</small>
              </div>
              <div className="form-field full">
                <label htmlFor="sourceUrl">Fonte ou página oficial</label>
                <input id="sourceUrl" value={form.sourceUrl} onChange={(event) => update("sourceUrl", event.target.value)} placeholder="https://..." />
              </div>
              <div className="form-field full">
                <label className="form-check">
                  <input type="checkbox" checked={form.featured} onChange={(event) => update("featured", event.target.checked)} />
                  Marcar como destaque no catálogo
                </label>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="button button-secondary" onClick={onClose} disabled={saving}>Cancelar</button>
            <button type="submit" className="button button-primary" disabled={saving}>
              {saving ? <><Loader2 size={16} className="loading-spinner" /> Salvando...</> : <><Save size={16} /> Salvar item</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
