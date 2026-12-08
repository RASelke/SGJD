"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  FolderClosed,
  MessageSquareText,
  GitBranch,
  BookOpen,
  History,
  Scale,
  Menu,
  X,
  ArrowUpRight,
  Search,
  FlaskConical,
} from "lucide-react";
import type { Snapshot } from "@/lib/services";
import { AppContext, Empty } from "./ui";
import {
  Dashboard,
  RequestsPage,
  OpinionsPage,
  FlowPage,
  HistoryPage,
} from "./modules";
import {
  DemandDetail,
  DemandsPage,
  NewDemandPage,
  RequestDetail,
} from "./demands";
const navigation = [
  { href: "/", label: "Painel", icon: LayoutDashboard },
  { href: "/demandas", label: "Demandas", icon: FolderClosed },
  {
    href: "/solicitacoes",
    label: "Solicitações de informação",
    icon: MessageSquareText,
  },
  { href: "/fluxo", label: "Fluxo jurídico", icon: GitBranch },
  { href: "/pareceres", label: "Banco de pareceres", icon: BookOpen },
  { href: "/historico", label: "Histórico", icon: History },
];
export function Application() {
  const [data, setData] = useState<Snapshot | null>(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [menu, setMenu] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const search = useSearchParams();
  const refresh = useCallback(async () => {
    const response = await fetch("/api/dados", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    setData(result);
    setError("");
  }, []);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/dados", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        return result as Snapshot;
      })
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((e) => {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Falha ao carregar dados.");
      });
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 6500);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (!menu) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setMenu(false);
      menuToggle.current?.focus();
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menu]);
  const parts = pathname.split("/").filter(Boolean);
  const moduleName = parts[0] || "";
  const id = parts[1] && /^\d+$/.test(parts[1]) ? Number(parts[1]) : undefined;
  const selected = navigation.find(
    (n) => n.href === (moduleName ? "/" + moduleName : "/"),
  );
  function renderPage() {
    if (!data) return null;
    if (parts.length > 2) return <Empty text="Página não encontrada." />;
    if (!moduleName) return <Dashboard />;
    if (moduleName === "demandas") {
      if (parts[1] === "nova") return <NewDemandPage />;
      if (id) {
        const d = data.demands.find((d) => d.id === id);
        return d ? (
          <DemandDetail demand={d} />
        ) : (
          <Empty text="Demanda não encontrada." />
        );
      }
      if (!parts[1]) return <DemandsPage />;
    }
    if (moduleName === "solicitacoes") {
      if (id) {
        const d = data.demands.find((d) => d.requests.some((r) => r.id === id));
        return d ? (
          <RequestDetail demand={d} requestId={id} />
        ) : (
          <Empty text="Solicitação não encontrada." />
        );
      }
      if (!parts[1])
        return (
          <RequestsPage
            key={search.get("status")}
            initialStatus={search.get("status") || ""}
          />
        );
    }
    if (moduleName === "pareceres" && (!parts[1] || id))
      return <OpinionsPage responseId={id} />;
    if (moduleName === "fluxo" && !parts[1]) return <FlowPage />;
    if (moduleName === "historico" && !parts[1]) return <HistoryPage />;
    return (
      <Empty text="Página não encontrada.">
        <Link href="/">Voltar ao painel</Link>
      </Empty>
    );
  }
  return (
    <div className="app-shell">
      <a className="skip-link" href="#conteudo">
        Ir para o conteúdo
      </a>
      {menu && (
        <button
          className="menu-scrim"
          aria-label="Fechar navegação"
          onClick={() => setMenu(false)}
        />
      )}
      <aside className={`sidebar ${menu ? "is-open" : ""}`}>
        <Link className="brand" href="/" onClick={() => setMenu(false)}>
          <span className="brand-symbol">
            <Scale size={25} />
          </span>
          <div>
            <strong>
              SGDJ<span> /</span>
            </strong>
            <small>GESTÃO DE DEMANDAS JURÍDICAS</small>
          </div>
        </Link>
        <div className="workspace-label">ESPAÇO DE TRABALHO</div>
        <nav aria-label="Navegação principal">
          {navigation.map((n) => (
            <Link
              className={
                (
                  n.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(n.href)
                )
                  ? "active"
                  : ""
              }
              aria-current={selected?.href === n.href ? "page" : undefined}
              href={n.href}
              key={n.href}
              onClick={() => setMenu(false)}
            >
              <n.icon size={19} />
              <span>{n.label}</span>
              {n.href === "/solicitacoes" && !!data?.metrics.pending && (
                <span className="nav-count">{data.metrics.pending}</span>
              )}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="prototype-label">
            <FlaskConical size={17} />
            <span>Protótipo acadêmico</span>
          </div>
          <p>
            Um ambiente para demonstrar
            <br />
            fluxos, interface e requisitos.
          </p>
          <div className="sidebar-version">
            <span>SGDJ · AV3</span>
            <span>v1.0</span>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-toggle"
              ref={menuToggle}
              aria-label={menu ? "Fechar navegação" : "Abrir navegação"}
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X size={23} /> : <Menu size={23} />}
            </button>
            <span className="breadcrumb">
              Assessoria Jurídica <span>/</span>{" "}
              <strong>{selected?.label || "SGDJ"}</strong>
            </span>
          </div>
          <form className="global-search" action="/demandas">
            <Search size={17} />
            <label className="sr-only" htmlFor="global-q">
              Pesquisar demandas
            </label>
            <input id="global-q" name="q" placeholder="Pesquisar demandas…" />
            <button aria-label="Pesquisar" className="icon-button">
              <ArrowUpRight size={17} />
            </button>
          </form>
          <div className="operator">
            <span className="avatar">AJ</span>
            <div>
              <strong>Usuário de demonstração</strong>
              <small>Assessoria Jurídica</small>
            </div>
          </div>
        </header>
        <main id="conteudo" className="main-content">
          {error ? (
            <section className="panel padded">
              <h1>Não foi possível carregar os dados.</h1>
              <p role="alert">{error}</p>
              <button
                className="button primary"
                onClick={() => refresh().catch((e) => setError(e.message))}
              >
                Tentar novamente
              </button>
            </section>
          ) : data ? (
            <AppContext.Provider value={{ data, refresh, notify: setToast }}>
              {renderPage()}
            </AppContext.Provider>
          ) : (
            <div className="loading" role="status">
              <span className="spinner" />
              Carregando registros do SGDJ…
            </div>
          )}
        </main>
      </div>
      {toast && (
        <div className="toast" role="status">
          <span>✓ {toast}</span>
          <button onClick={() => setToast("")} aria-label="Fechar mensagem">
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
