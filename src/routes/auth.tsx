import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { TextField } from "@/components/admin/Fields";
import { Shield, ArrowRight } from "lucide-react";
export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Acesso administrativo — ecco" }, { name: "robots", content: "noindex" }, { name: "description", content: "Acesso restrito aos administradores da ecco." }] }),
  component: Login,
});
function Login() {
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [info, setInfo] = useState(""); const navigate = Route.useNavigate();
  return <main className="flex min-h-screen items-center justify-center px-5"><div className="w-full max-w-sm">
    <Link to="/" className="logo-text block text-center text-5xl">ecco</Link>
    <form className="glass mt-10 grid gap-5 p-7" onSubmit={async e => { e.preventDefault(); setBusy(true); setError("");
      const result = await supabase.auth.signInWithPassword({ email, password });
      if (result.error) { setError("E-mail ou senha inválidos, ou conta não autorizada."); setBusy(false); return; }
      const { data: user } = await supabase.auth.getUser();
      const role = user.user ? await supabase.rpc("has_role", { _user_id: user.user.id, _role: "admin" }) : null;
      if (!role?.data) { await supabase.auth.signOut(); setError("Esta conta não tem acesso administrativo."); setBusy(false); return; }
      await navigate({ to: "/admin" });
    }}>
      <div className="flex items-center gap-3"><Shield className="size-5 text-muted-foreground" /><h1 className="text-xl font-semibold">Painel administrativo</h1></div>
      <TextField label="E-mail" value={email} onChange={setEmail} type="email" /><TextField label="Senha" value={password} onChange={setPassword} type="password" />
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <button disabled={busy} className="pill-button bg-primary text-primary-foreground" type="submit">{busy ? "Entrando…" : "Entrar"}<ArrowRight className="size-4" /></button>
      {info && <p role="status" className="text-sm text-muted-foreground">{info}</p>}
      <button type="button" disabled={busy} className="text-left text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground" onClick={async () => {
        setError(""); setInfo("");
        if (!email.trim()) { setError("Digite seu e-mail acima primeiro."); return; }
        setBusy(true);
        const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
        setBusy(false);
        if (err) { setError("Não foi possível enviar o e-mail agora. Tente de novo em alguns minutos."); return; }
        setInfo("Se este e-mail tiver acesso, enviamos um link para definir a senha. Confira também o spam.");
      }}>Primeiro acesso ou esqueceu a senha? Receber link por e-mail</button>
      <p className="text-xs leading-relaxed text-muted-foreground">Acesso apenas para administradores autorizados. Não há cadastro público.</p>
    </form><Link to="/" className="mt-6 block text-center text-sm text-muted-foreground">Voltar ao site</Link>
  </div></main>;
}
