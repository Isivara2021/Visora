import { useState } from "react";
import { db, check, save, list, draft, persist } from "./core";
export function Auth({ reset = false }: { reset?: boolean }) {
  const [message, tell] = useState("");
  if (!db)
    return (
      <main className="panel">
        <h2>Sign in</h2>
        <p>
          Account access needs a Supabase URL and publishable key. Guest boards
          stay in this browser.
        </p>
        <a className="primary" href="#dashboard">
          Continue as guest
        </a>
      </main>
    );
  return (
    <form
      className="panel"
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget),
          email = String(data.get("email")),
          password = String(data.get("password"));
        const action = (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
          "value",
        );
        try {
          if (action === "google") {
            check(await db!.auth.signInWithOAuth({ provider: "google" }));
            return;
          }
          if (action === "recover") {
            check(
              await db!.auth.resetPasswordForEmail(email, {
                redirectTo: location.origin,
              }),
            );
            return tell("Check your inbox for a reset link.");
          }
          if (reset) check(await db!.auth.updateUser({ password }));
          else if (action === "register") {
            const r = await db!.auth.signUp({ email, password });
            check(r);
            if (!r.data.session)
              return tell("Check your email to verify your address.");
          } else check(await db!.auth.signInWithPassword({ email, password }));
          location.hash = "dashboard";
        } catch (e) {
          tell(String(e));
        }
      }}
    >
      <h2>{reset ? "New password" : "Welcome to Vihara's Vision Board"}</h2>
      {!reset && (
        <label>
          Email
          <input type="email" required name="email" />
        </label>
      )}
      <label>
        Password
        <input type="password" required minLength={8} name="password" />
      </label>
      <button className="primary">
        {reset ? "Update password" : "Sign in"}
      </button>
      {!reset && (
        <>
          <button value="register">Register</button>
          <button formNoValidate value="recover">
            Forgot password
          </button>
          {import.meta.env.VITE_GOOGLE_LOGIN === "true" && (
            <button formNoValidate value="google">
              Google
            </button>
          )}
        </>
      )}
      <p>{message}</p>
      <a href="#dashboard">Continue to dashboard</a>
    </form>
  );
}
export function Account({ user }: { user: string }) {
  const [paths, show] = useState<string[]>([]);
  async function load() {
    const r = await db!.storage.from("inspiration").list(user);
    check(r);
    show(r.data!.map((x) => x.name));
  }
  return (
    <main className="panel">
      <h2>Account</h2>
      <a href="#reset">Change password</a>
      <button
        onClick={async () => {
          try {
            check(await db!.auth.signOut());
            location.hash = "";
          } catch (e) {
            alert(e);
          }
        }}
      >
        Sign out
      </button>
      <button
        onClick={async () => {
          try {
            if (
              !confirm(
                "Copy guest boards and replace your account discovery draft with this browser’s draft?",
              )
            )
              return;
            for (const b of await list(""))
              await save({ ...b, id: crypto.randomUUID() }, user);
            await persist(await draft(""), user);
            location.reload();
          } catch (e) {
            alert(e);
          }
        }}
      >
        Import guest work
      </button>
      <button onClick={() => load().catch(alert)}>Manage uploads</button>
      <p>
        Removing a stored file keeps copies already embedded in boards and
        drafts.
      </p>
      {paths.map((x) => (
        <button
          key={x}
          onClick={async () => {
            try {
              check(
                await db!.storage.from("inspiration").remove([user + "/" + x]),
              );
              await load();
            } catch (e) {
              alert(e);
            }
          }}
        >
          Delete {x}
        </button>
      ))}
    </main>
  );
}
