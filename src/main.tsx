import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import {
  board,
  db,
  list,
  save,
  remove,
  draft,
  persist,
  initial,
  type Board,
  type Draft,
} from "./core";
import Home, { Gallery, Logo } from "./Home";
import { Auth, Account } from "./Account";
import Discover from "./Discover";
import "./style.css";
import "./story.css";
const Editor = lazy(() => import("./Editor"));
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main className="panel">
        Unable to display this page. <a href="/">Return home</a>
      </main>
    ) : (
      this.props.children
    );
  }
}
function App() {
  const [route, routeTo] = useState(location.hash.slice(1)),
    [user, login] = useState<string | null>(db ? null : "");
  useEffect(() => {
    function navigate() {
      routeTo(location.hash.slice(1));
      scrollTo(0, 0);
    }
    window.addEventListener("hashchange", navigate);
    const listener = db?.auth.onAuthStateChange((event, s) => {
      login(s?.user.id || "");
      if (event === "PASSWORD_RECOVERY") location.hash = "reset";
      else if (event === "SIGNED_IN" && !location.hash)
        location.hash = "dashboard";
    });
    return () => {
      listener?.data.subscription.unsubscribe();
      window.removeEventListener("hashchange", navigate);
    };
  }, []);
  if (user === null) return <p>Opening Vihara's Vision Board…</p>;
  return <Pages key={user} user={user} route={route} />;
}
function Pages({ user, route }: { user: string; route: string }) {
  const [boards, update] = useState<Board[]>([]),
    [d, setDraft] = useState<Draft>(initial),
    [ready, loaded] = useState(false),
    [error, fail] = useState(""),
    [shared, display] = useState("");
  const writes = useRef(Promise.resolve());
  const timer = useRef(0);
  const pending = useRef<Draft | null>(null);
  function commitDraft() {
    const next = pending.current;
    if (!next) return;
    pending.current = null;
    writes.current = writes.current
      .then(() => persist(next, user))
      .catch((e) => fail("Draft save failed. " + e));
  }
  useEffect(() => {
    window.addEventListener("pagehide", commitDraft);
    return () => {
      window.removeEventListener("pagehide", commitDraft);
      commitDraft();
    };
  }, []);
  useEffect(() => {
    Promise.all([list(user), draft(user)])
      .then(([rows, d]) => {
        update(rows);
        setDraft(d);
        loaded(true);
      })
      .catch((e) => fail(String(e)));
  }, [user]);
  useEffect(() => {
    document.getElementById(route)?.scrollIntoView();
    if (route.startsWith("share/")) {
      if (!db) return fail("Sharing requires Supabase.");
      db.rpc("read_share", { token: route.slice(6) }).then((r) => {
        if (r.error || !r.data) fail("This share link is unavailable.");
        else display(r.data);
      });
    }
  }, [route, ready]);
  function change(next: Draft) {
    setDraft(next);
    pending.current = next;
    clearTimeout(timer.current);
    if (!user || next.step !== d.step) commitDraft();
    else timer.current = window.setTimeout(commitDraft, 600);
  }
  async function store(b: Board) {
    await save(b, user);
    update((rows) => [b, ...rows.filter((x) => x.id !== b.id)]);
  }
  async function open(b: Board) {
    await store(b);
    location.hash = "edit/" + b.id;
  }
  function choose(i: number) {
    void open(board(i)).catch((e) => fail(String(e)));
  }
  const selected = boards.find((x) => "edit/" + x.id === route);
  const header = (
    <header>
      <Logo />
      <a href="#discover">Discovery</a>
      <a href="#dashboard">My boards</a>
      <a href={user ? "#account" : "#auth"}>{user ? "Account" : "Sign in"}</a>
    </header>
  );
  if (route.startsWith("share/"))
    return (
      <main className="panel">
        <Logo />
        {shared ? (
          <img src={shared} alt="Shared vision board" />
        ) : (
          error || "Opening snapshot…"
        )}
      </main>
    );
  return (
    <>
      {error && (
        <div role="alert" className="p-4 bg-red-100">
          {error}
        </div>
      )}
      {["", "how", "templates", "features"].includes(route) ? (
        <Home user={user} choose={choose} />
      ) : selected ? (
        <Suspense fallback="Opening editor…">
          <Editor key={selected.id} b={selected} user={user} save={store} />
        </Suspense>
      ) : (
        <>
          {route !== "discover" && header}
          {route === "auth" || route === "reset" ? (
            <Auth reset={route === "reset"} />
          ) : route === "account" && user ? (
            <Account user={user} />
          ) : !ready ? (
            "Loading…"
          ) : route === "discover" ? (
            <Discover d={d} change={change} open={open} user={user} />
          ) : route === "dashboard" ? (
            <>
              <main className="panel">
                <small>
                  {user ? "PRIVATE WORKSPACE" : "GUEST · SAVED IN THIS BROWSER"}
                </small>
                <h2>
                  {d.profile?.name
                    ? "Welcome back, " + d.profile.name + "!"
                    : "Your dream studio"}
                </h2>
                <a href="#discover" className="primary">
                  {d.step || d.intro
                    ? "Resume discovery"
                    : "Create my vision board"}
                </a>
                <button
                  onClick={() => {
                    if (
                      confirm(
                        "Clear your discovery answers and draft images? Saved boards stay intact.",
                      )
                    ) {
                      change(initial);
                      location.hash = "discover";
                    }
                  }}
                >
                  Start fresh
                </button>
                <h3>Saved boards · newest first</h3>
                {!boards.length && (
                  <p>
                    Your first board starts with a few questions or a template
                    below.
                  </p>
                )}
                <div className="grid gap-6 sm:grid-cols-2">
                  {boards
                    .slice()
                    .sort((a, b) => b.date - a.date)
                    .map((b) => (
                      <div key={b.id}>
                        <a href={"#edit/" + b.id}>
                          {b.preview && (
                            <img src={b.preview} alt="" loading="lazy" />
                          )}
                          <h3>{b.title}</h3>Open & export ↗
                        </a>
                        <br />
                        <button
                          onClick={() =>
                            store({
                              ...b,
                              id: crypto.randomUUID(),
                              title: b.title + " copy",
                            }).catch(alert)
                          }
                        >
                          Duplicate
                        </button>
                        <button
                          onClick={() => {
                            const title = prompt("Board name", b.title)?.trim();
                            if (title) store({ ...b, title }).catch(alert);
                          }}
                        >
                          Rename
                        </button>
                        <button
                          onClick={async () => {
                            if (
                              confirm("Delete this board and its share link?")
                            )
                              try {
                                await remove(b.id, user);
                                update((rows) =>
                                  rows.filter((x) => x.id !== b.id),
                                );
                              } catch (e) {
                                alert(e);
                              }
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                </div>
              </main>
              <Gallery choose={choose} />
            </>
          ) : (
            <main className="panel">
              <h2>{route}</h2>
              {route === "privacy"
                ? "Guest work stays in this browser. Account data and uploads are stored in Supabase. AI generation sends text to Google and queries to image providers. Share links display snapshots until revoked. Delete boards from your dashboard."
                : route === "terms"
                  ? "Only upload content you have rights to use. Review generated content and provider licenses before publishing. Vihara's Vision Board is for creative reflection and cannot guarantee outcomes."
                  : import.meta.env.VITE_CONTACT ||
                    "Contact details have not been configured."}
            </main>
          )}
        </>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <Boundary>
    <App />
  </Boundary>,
);
