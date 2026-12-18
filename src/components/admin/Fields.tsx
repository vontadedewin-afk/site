import { useState, type ReactNode } from "react";
import { Upload, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { NamedIcon, ICON_NAMES } from "@/components/site/icons";
import type { Tag } from "@/lib/site-types";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid gap-2 text-sm text-foreground/85">{label}{children}</label>;
}
export function TextField({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return <Field label={label}><Input type={type} value={value} onChange={e => onChange(e.target.value)} /></Field>;
}
export function MediaField({ label, value, onChange, audio = false }: { label: string; value: string; onChange: (v: string) => void; audio?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState("");
  return <div className="grid gap-3"><TextField label={label} value={value} onChange={onChange} />
    <label className="pill-button w-fit cursor-pointer"><Upload className="size-4" />{busy ? "Enviando…" : "Enviar arquivo"}
      <input aria-label={`Upload: ${label}`} className="sr-only" type="file" accept={audio ? "audio/*" : "image/*"} disabled={busy} onChange={async e => {
        const file = e.target.files?.[0]; if (!file) return;
        if (file.size > 30 * 1024 * 1024) { toast.error("O limite é 30 MB."); return; }
        setBusy(true);
        try {
          const ext = file.name.split(".").pop()?.replace(/[^a-z0-9]/gi, "") || "bin";
          const path = `${crypto.randomUUID()}.${ext}`;
          const { error } = await supabase.storage.from("media").upload(path, file);
          if (error) throw error;
          if (!audio) setPreview(URL.createObjectURL(file));
          onChange(`/api/public/media/${path}`);
          toast.success("Arquivo enviado. Salve para publicar.");
        } catch { toast.error("Não foi possível enviar o arquivo."); } finally { setBusy(false); }
      }} />
    </label>
    {!audio && value && <img src={preview || value} alt="Prévia da imagem" className="h-32 w-full rounded-xl object-contain bg-secondary" />}
  </div>;
}
export function TagsField({ tags, onChange }: { tags: Tag[]; onChange: (v: Tag[]) => void }) {
  const [label, setLabel] = useState(""); const [icon, setIcon] = useState("tag");
  return <div className="grid gap-3"><p className="text-sm">Tags personalizadas</p>
    <div className="flex flex-wrap gap-2">{tags.map((t, i) => <button type="button" key={i} className="chip normal-case tracking-normal" onClick={() => onChange(tags.filter((_, n) => n !== i))}><NamedIcon name={t.icon} className="size-3" />{t.label}<X className="size-3" /></button>)}</div>
    <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-2"><Input aria-label="Nova tag" value={label} onChange={e => setLabel(e.target.value)} placeholder="Ex: Designer" />
      <select aria-label="Ícone da tag" value={icon} onChange={e => setIcon(e.target.value)} className="rounded-lg border border-input bg-secondary px-2 text-xs">{ICON_NAMES.map(n => <option key={n}>{n}</option>)}</select>
      <button type="button" className="pill-button px-3" onClick={() => { if (label.trim()) { onChange([...tags, { label: label.trim(), icon }]); setLabel(""); } }}>+</button>
    </div>
  </div>;
}
