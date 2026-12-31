import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Menu,
  Star,
  Leaf,
  Images,
  SlidersHorizontal,
  Download,
} from "lucide-react";
import { Button } from "./Button";
import { Isii } from "./Pip";
import { names, colors, sample } from "./core";
import { useState } from "react";
export function Logo() {
  return (
    <a href="#" className="logo">
      <Isii />
      vihara's vision board
    </a>
  );
}
export function Gallery({ choose }: { choose: (n: number) => void }) {
  const [all, more] = useState(false);
  return (
    <section id="templates">
      <small>THE COLLECTION</small>
      <h2>Find your aesthetic</h2>
      <div className="grid gap-6 md:grid-cols-3">
        {names.slice(0, all ? 15 : 3).map((name, i) => (
          <button key={name} onClick={() => choose(i)}>
            <div
              className="swatch"
              style={{
                background: "#" + colors[i],
                gridTemplateColumns: (i % 3) + 1 + "fr 2fr",
              }}
            >
              {[0, 1, 2, 3].map((j) => (
                <img
                  key={j}
                  loading="lazy"
                  src={
                    sample(
                      [3, 7, 1, 6, 4, 2, 8, 2, 5, 4, 0, 6, 3, 7, 0][i] + j * 2,
                    ).src
                  }
                />
              ))}
            </div>
            {name} <ArrowUpRight />
          </button>
        ))}
      </div>
      <button className="outlineBtn" onClick={() => more(!all)}>
        {all ? "Show fewer" : "View all 15 templates"}
      </button>
    </section>
  );
}
export default function Home({
  choose,
  user,
}: {
  choose: (n: number) => void;
  user: string;
}) {
  const [menu, toggle] = useState(false);
  const start = (
    <Button asChild>
      <a href="#discover">
        Create my vision board <ArrowRight size={19} />
      </a>
    </Button>
  );
  return (
    <>
      <header>
        <Logo />
        <nav className={menu ? "open" : ""} onClick={() => toggle(false)}>
          <a href="#how">How it works</a>
          <a href="#features">Features</a>
          <a href="#templates">Templates</a>
        </nav>
        <div className="flex items-center gap-6">
          <a href={user ? "#dashboard" : "#auth"}>
            {user ? "Dashboard" : "Sign in"}
          </a>
          {start}
          <button
            className="mobile"
            aria-label="Menu"
            onClick={() => toggle(!menu)}
          >
            <Menu />
          </button>
        </div>
      </header>
      <main className="hero">
        <div>
          <small>
            <Sparkles size={16} /> A VISION BOARD ADVENTURE
          </small>
          <h1>
            Dream sweetly, Vihara.
            <br />
            <em>Isii’s got the map.</em>
          </h1>
          <p>
            Join Isii on a trip to your future, where coffee is strong, the
            passport is always half-packed, and every dance break is strategic.
            Expect chocolates, roses, flowers, chess moves, and little adventures
            — Isii has quite the itinerary for you, sweetie.
            Pick your favorite moments and turn them into Vihara's vision
            board with AI.
          </p>
          <div className="flex flex-wrap gap-6 items-center">
            {start}
            <a className="underline underline-offset-5" href="#templates">
              Explore templates
            </a>
          </div>
          <aside>Free to start &nbsp; · &nbsp; No account required</aside>
          <a href="#dashboard" className="text-sm">
            My boards <ArrowUpRight size={15} />
          </a>
        </div>
        <div className="postcard" aria-label="Isii with Vihara's vision board">
          <svg viewBox="0 0 500 370" aria-hidden="true">
            <path
              d="M25 183 Q-20 17 200 23 T475 145 T355 341 T25 183"
              fill="#e7deff"
            />
            <path
              d="M44 284 C60 322 160 339 156 237 S245 61 350 64 S440 155 421 226"
              stroke="#9e83ec"
              strokeWidth="4"
              strokeDasharray="9 11"
              fill="none"
            />
          </svg>
          <figure>
            <img src="/0.webp" />
            Explore
          </figure>
          <figure>
            <img src="/3.webp" />
            Breathe
          </figure>
          <Isii happy />
          <b>✦</b>
          <i>✦</i>
          <strong>♡</strong>
        </div>
      </main>
      <section id="how">
        <small>THE PROCESS</small>
        <h2>How it works</h2>
        <div className="grid gap-8 sm:grid-cols-4">
          {[
            "Discover yourself (coffee first)",
            "Share your dreams (dramatically)",
            "Let AI connect the dots",
            "Make it your own",
          ].map((x, i) => (
            <div key={x}>
              <small>0{i + 1}</small>
              <h3>{x}</h3>
              <p>
                {
                  [
                    "Explore your values, your coffee order, and your personal style.",
                    "Write down goals, travel dreams, and the next dance move.",
                    "Translate your answers into colors, images and words.",
                    "Arrange each piece and download your board.",
                  ][i]
                }
              </p>
            </div>
          ))}
        </div>
      </section>
      <Gallery choose={choose} />
      <section id="features">
        <small>YOUR CREATIVE TOOLKIT</small>
        <h2>From ideas to artwork</h2>
        <div className="flex flex-wrap justify-center gap-10">
          {[Star, Leaf, Images, SlidersHorizontal, Download].map((Icon, i) => (
            <div key={i}>
              <Icon />{" "}
              {
                [
                  "AI personalization",
                  "15 styles",
                  "Private uploads",
                  "Canvas editing",
                  "Export & share",
                ][i]
              }
            </div>
          ))}
        </div>
      </section>
      <section>
        <small>SAMPLE TESTIMONIALS</small>
        <h3>“I can see my next chapter in one glance.”</h3>
        <p>“I made space for the little things, like slow mornings.”</p>
        <br />
        {start}
      </section>
      <footer>
        <Logo />
        {["how", "features", "templates", "privacy", "terms", "contact"].map(
          (x) => (
            <a key={x} href={"#" + x}>
              {x}
            </a>
          ),
        )}
      </footer>
    </>
  );
}
