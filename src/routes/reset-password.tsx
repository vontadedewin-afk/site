import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { TextField } from "@/components/admin/Fields";
import { KeyRound, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({ meta: [{ title: "Definir senha — ecco" }, { name: "robots", content: "noindex" }, { name: "description", content: "Defina a senha do acesso administrativo da ecco." }] }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = Route.useNavigate();
  const [ready, setReady] = useState<"checking" | "ok" | "invalid">("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    // O cliente troca o link do e-mail por uma sessão ao iniciar; aqui só conferimos o resultado.
    void supabase.auth.getSession().then(({ data }) => {
      if (alive) setReady(data.session ? "ok" : "invalid");
    });
    return () => { alive = false; };
  }, []);

  return <main className="flex min-h-screen items-center justify-center px-5"><div className="w-full max-w-sm">
    <Link to="/" className="logo-text block text-center text-5xl">ecco</Link>
    <div className="glass mt-10 grid gap-5 p-7">
      <div className="flex items-center gap-3"><KeyRound className="size-5 text-muted-foreground" /><h1 className="text-xl font-semibold">Definir senha</h1></div>
      {ready === "checking" && <p className="text-sm text-muted-foreground">Verificando o link…</p>}
      {ready === "invalid" && <>
        <p role="alert" className="text-sm text-destructive">Este link expirou ou já foi usado.</p>
        <Link to="/auth" className="pill-button bg-primary text-primary-foreground">Pedir um novo link<ArrowRight className="size-4" /></Link>
      </>}
      {ready === "ok" && <form className="grid gap-5" onSubmit={async e => {
        e.preventDefault(); setError("");
        if (password.length < 8) { setError("A senha precisa ter pelo menos 8 caracteres."); return; }
        if (password !== confirm) { setError("As senhas não são iguais."); return; }
        setBusy(true);
        const { error: err } = await supabase.auth.updateUser({ password });
        if (err) { setError("Não foi possível salvar. Tente uma senha mais forte."); setBusy(false); return; }
        await navigate({ to: "/admin" });
      }}>
        <TextField label="Nova senha" value={password} onChange={setPassword} type="password" />
        <TextField label="Repetir a senha" value={confirm} onChange={setConfirm} type="password" />
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <button disabled={busy} className="pill-button bg-primary text-primary-foreground" type="submit">{busy ? "Salvando…" : "Salvar e entrar"}<ArrowRight className="size-4" /></button>
      </form>}
    </div>
  </div></main>;
}
