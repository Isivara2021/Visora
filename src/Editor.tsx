import { useEffect, useRef, useState } from "react";
import {
  Canvas,
  Textbox,
  Rect,
  Circle,
  FabricImage,
  type FabricObject,
} from "fabric";
import {
  db,
  check,
  fonts,
  names,
  sample,
  type Board,
  type Photo,
} from "./core";
import { Upload } from "./Discover";
import { compose, picture, W, H as boardHeight } from "./layout";
export default function Editor({
  b,
  user,
  save,
}: {
  b: Board;
  user: string;
  save: (b: Board) => Promise<void>;
}) {
  const [H, setHeight] = useState(b.height ?? (b.canvas ? 820 : boardHeight));
  const wrap = useRef<HTMLDivElement>(null);
  const [c, set] = useState<Canvas>(),
    [selected, pick] = useState<FabricObject>(),
    [status, msg] = useState("Loading…"),
    [zoom, Z] = useState(1),
    [pan, P] = useState(false);
  const history = useRef<string[]>([]),
    future = useRef<string[]>([]),
    timer = useRef<number>(0),
    queue = useRef(Promise.resolve()),
    model = useRef({ ...b });
  const snapshot = (cv: Canvas) =>
    JSON.stringify({
      template: model.current.template,
      boardHeight: cv.getHeight(),
      ...cv.toObject([
        "lockMovementX",
        "lockMovementY",
        "lockRotation",
        "lockScalingX",
        "lockScalingY",
        "editable",
      ]),
    });
  function flush(cv: Canvas) {
    clearTimeout(timer.current);
    const next = {
      ...model.current,
      height: cv.getHeight(),
      canvas: JSON.parse(snapshot(cv)),
      preview: cv.toDataURL({ format: "jpeg", multiplier: 0.3 }),
    };
    queue.current = queue.current
      .then(() => save(next))
      .then(() => msg("Saved"))
      .catch((e) => msg("Save failed — " + e));
    return queue.current;
  }
  function record(cv: Canvas) {
    cv.requestRenderAll();
    const data = snapshot(cv);
    if (history.current.at(-1) === data) return;
    history.current = [...history.current.slice(-39), data];
    future.current = [];
    msg("Saving…");
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => flush(cv), 650);
  }
  useEffect(() => {
    const cv = new Canvas(document.createElement("canvas"), {
      width: W,
      height: H,
      preserveObjectStacking: true,
    });
    let alive = true;
    const select = () => pick(cv.getActiveObject());
    cv.on("selection:created", select);
    cv.on("selection:updated", select);
    cv.on("selection:cleared", select);
    cv.on("object:modified", () => record(cv));
    cv.on("text:changed", () => record(cv));
    async function init() {
      if (b.canvas) {
        await document.fonts.ready;
        await cv.loadFromJSON(b.canvas);
      } else await compose(cv, b, b.template);
      if (alive) {
        set(cv);
        record(cv);
      }
    }
    init().catch((e) => msg("Cannot load artwork — " + e));
    function leave() {
      if (history.current.length) void flush(cv);
    }
    window.addEventListener("pagehide", leave);
    return () => {
      alive = false;
      window.removeEventListener("pagehide", leave);
      leave();
      void cv.dispose();
    };
  }, []);
  useEffect(() => {
    if (!c) return;
    wrap.current!.appendChild(c.wrapperEl);
    const resize = () => {
      const w = (wrap.current!.clientWidth - 32) * zoom;
      c.setDimensions(
        { width: w + "px", height: (w * H) / W + "px" },
        { cssOnly: true },
      );
      c.calcOffset();
    };
    const obs = new ResizeObserver(resize);
    obs.observe(wrap.current!);
    resize();
    return () => obs.disconnect();
  }, [c, zoom, H]);
  async function undo(redo = false) {
    if (!c) return;
    const h = history.current,
      f = future.current;
    if (redo && f.length) h.push(f.pop()!);
    else if (!redo && h.length > 1) f.push(h.pop()!);
    else return;
    c.discardActiveObject();
    const data = JSON.parse(h.at(-1)!);
    model.current.template = data.template;
    await c.loadFromJSON(data);
    c.setDimensions(
      { width: W, height: data.boardHeight },
      { backstoreOnly: true },
    );
    setHeight(data.boardHeight);
    c.requestRenderAll();
    void flush(c);
  }
  function erase() {
    if (c) {
      const objects = c.getActiveObjects();
      c.discardActiveObject();
      c.remove(...objects.filter((o) => !o.lockMovementX));
      record(c);
    }
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.target !== document.body) return;
      if (e.key === "Delete") erase();
      if ((e.ctrlKey || e.metaKey) && e.key === "z") {
        e.preventDefault();
        void undo(e.shiftKey);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  if (!c)
    return (
      <div className="panel">
        {status}
        <a href="#dashboard"> Dashboard</a>
      </div>
    );
  function add(o: FabricObject) {
    if (c) {
      o.set({ left: 600, top: 410 });
      c.add(o);
      c.setActiveObject(o);
      record(c);
    }
  }
  async function image(p: Photo) {
    try {
      const img = await picture(p.src);
      img.scaleToWidth(320);
      add(img);
    } catch (e) {
      alert(e);
    }
  }
  function change(props: object) {
    if (c && selected) {
      selected.set(props);
      selected.setCoords();
      record(c);
    }
  }
  async function download(type: string) {
    if (!c) return;
    c.discardActiveObject();
    c.requestRenderAll();
    const data = c.toDataURL({
      format: "png",
      multiplier: type === "PNG" ? 1 : 3,
    });
    if (type === "PDF") {
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "pt",
        format: [W, H],
      });
      pdf.addImage(data, "PNG", 0, 0, W, H);
      pdf.save(b.title + ".pdf");
    } else {
      const a = document.createElement("a");
      a.download = b.title + ".png";
      a.href = data;
      a.click();
    }
  }
  async function share(revoke = false) {
    if (!db || !user) return alert("Sign in and import your board to share.");
    if (revoke) {
      check(await db.from("board_shares").delete().eq("board", b.id));
      return alert("Link revoked");
    }
    if (
      !c ||
      !confirm(
        "Publish a snapshot? All uploaded and embedded images will be omitted. Check your text for personal information.",
      )
    )
      return;
    await flush(c);
    const hidden = c
      .getObjects()
      .filter(
        (o) =>
          o instanceof FabricImage &&
          !/^https:\/\/images\.(pexels|unsplash)\.com\//.test(o.getSrc()) &&
          !/\/\d\.webp$/.test(o.getSrc()),
      );
    hidden.forEach((o) => (o.visible = false));
    const preview = c.toDataURL({ format: "jpeg", multiplier: 1 });
    hidden.forEach((o) => (o.visible = true));
    c.requestRenderAll();
    const r = await db
      .from("board_shares")
      .upsert(
        { board: b.id, payload: { preview } },
        { onConflict: "owner,board" },
      )
      .select("id")
      .single();
    check(r);
    prompt("Copy link", location.origin + "/#share/" + r.data!.id);
  }
  const locked = selected?.lockMovementX;
  return (
    <>
      <div className="bar">
        <button
          onClick={async () => {
            await flush(c);
            location.hash = "dashboard";
          }}
        >
          ← Boards
        </button>
        {b.title}
        <button onClick={() => undo()}>Undo</button>
        <button onClick={() => undo(true)}>Redo</button>
        <button onClick={() => flush(c)}>Save</button>
        <span role="status">{status}</span>
        {["PNG", "HD PNG", "PDF"].map((t) => (
          <button key={t} onClick={() => download(t).catch(alert)}>
            {t}
          </button>
        ))}
        <button onClick={() => share().catch(alert)}>Share</button>
        {user && (
          <button onClick={() => share(true).catch(alert)}>Revoke</button>
        )}
      </div>
      <div className="studio">
        <div className="tools">
          <h3>Elements</h3>
          {["Text", "Quote", "Affirmation", "✦", "♡", "🌿", "☀"].map((x, i) => (
            <button
              key={x}
              onClick={() =>
                add(
                  new Textbox(b.lines[[99, 2, 1][i]] || x, {
                    fontFamily: "Caveat",
                    fontSize: 54,
                    width: 270,
                  }),
                )
              }
            >
              + {x}
            </button>
          ))}
          <button
            onClick={() =>
              add(new Rect({ width: 190, height: 100, fill: "#a49f80" }))
            }
          >
            + Rectangle
          </button>
          <button
            onClick={() => add(new Circle({ radius: 70, fill: "#879678" }))}
          >
            + Circle
          </button>
          <Upload
            user={user}
            add={(p) => {
              model.current.photos = [...model.current.photos, p];
              void image(p);
            }}
          />
          <div className="grid grid-cols-2">
            {[
              ...model.current.photos,
              ...Array.from({ length: 9 }, (_, i) => sample(i)),
            ].map((p, i) => (
              <button key={i} onClick={() => image(p)}>
                <img alt={"Add image " + i} src={p.src} />
              </button>
            ))}
          </div>
        </div>
        <div
          ref={wrap}
          className="workspace"
          onPointerDown={(e) => {
            if (pan) e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (pan && e.buttons)
              e.currentTarget.scrollBy(-e.movementX, -e.movementY);
          }}
          style={{ touchAction: pan ? "none" : "auto" }}
        ></div>
        <div className="tools">
          <h3>Design</h3>
          <select
            aria-label="Template"
            value={model.current.template}
            onChange={async (e) => {
              const t = +e.target.value;
              if (
                confirm(
                  "Recompose from original content? Undo restores previous artwork.",
                )
              )
                try {
                  await compose(c, model.current, t);
                  c.setDimensions(
                    { width: W, height: boardHeight },
                    { backstoreOnly: true },
                  );
                  setHeight(boardHeight);
                  model.current.template = t;
                  record(c);
                } catch (e) {
                  alert(e);
                }
            }}
          >
            {names.map((n, i) => (
              <option key={n} value={i}>
                {n}
              </option>
            ))}
          </select>
          <label>
            Paper{" "}
            <input
              type="color"
              value={String(c.backgroundColor)}
              onChange={(e) => {
                c.backgroundColor = e.target.value;
                record(c);
              }}
            />
          </label>
          <label>
            Zoom{" "}
            <input
              type="range"
              min=".4"
              max="3"
              step=".1"
              value={zoom}
              onChange={(e) => Z(+e.target.value)}
            />
          </label>
          <button
            onClick={() => {
              c.upperCanvasEl.style.pointerEvents = pan ? "auto" : "none";
              P(!pan);
            }}
          >
            {pan ? "Select" : "Pan"}
          </button>
          {selected ? (
            <div key={selected.type}>
              <button
                onClick={() =>
                  change({
                    lockMovementX: !locked,
                    lockMovementY: !locked,
                    lockScalingX: !locked,
                    lockScalingY: !locked,
                    lockRotation: !locked,
                    editable: locked,
                  })
                }
              >
                {locked ? "Unlock" : "Lock"}
              </button>
              {!locked && (
                <>
                  {selected instanceof Textbox && (
                    <>
                      <textarea
                        aria-label="Text"
                        defaultValue={selected.text}
                        onChange={(e) => change({ text: e.target.value })}
                      />
                      <select
                        defaultValue={selected.fontFamily}
                        onChange={(e) => change({ fontFamily: e.target.value })}
                      >
                        {fonts.map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min="6"
                        max="220"
                        defaultValue={selected.fontSize}
                        onChange={(e) =>
                          change({ fontSize: Math.max(6, +e.target.value) })
                        }
                      />
                    </>
                  )}
                  {selected instanceof FabricImage ? (
                    <>
                      {["X", "Y"].map((axis) => (
                        <label key={axis}>
                          Crop {axis}
                          <input
                            type="range"
                            min="0"
                            max=".85"
                            step=".01"
                            defaultValue="0"
                            onChange={(e) => {
                              const k = axis === "X" ? "width" : "height",
                                size = selected.getOriginalSize()[k],
                                cut = size * +e.target.value;
                              change({
                                [k]: size - cut,
                                ["crop" + axis]: cut / 2,
                              });
                            }}
                          />
                        </label>
                      ))}
                    </>
                  ) : (
                    <label>
                      Color{" "}
                      <input
                        type="color"
                        defaultValue={String(selected.fill)}
                        onChange={(e) => change({ fill: e.target.value })}
                      />
                    </label>
                  )}
                  <button
                    onClick={async () => {
                      for (const o of c.getActiveObjects())
                        add(await o.clone());
                    }}
                  >
                    Duplicate
                  </button>
                  <button onClick={erase}>Delete</button>
                  <button
                    onClick={() => {
                      c.bringObjectForward(selected);
                      record(c);
                    }}
                  >
                    Forward
                  </button>
                  <button
                    onClick={() => {
                      c.sendObjectBackwards(selected);
                      record(c);
                    }}
                  >
                    Backward
                  </button>
                  {[0, 1, 2].map((i) => (
                    <button
                      key={i}
                      onClick={() =>
                        change({
                          left: [
                            selected.getScaledWidth() / 2,
                            600,
                            W - selected.getScaledWidth() / 2,
                          ][i],
                        })
                      }
                    >
                      {["Left", "Center", "Right"][i]}
                    </button>
                  ))}
                </>
              )}
            </div>
          ) : (
            <p>Choose an object. Shift-click to select several.</p>
          )}
        </div>
      </div>
      {b.photos.map(
        (p) =>
          p.credit && (
            <a key={p.src} className="p-3" href={p.url}>
              {p.credit}
            </a>
          ),
      )}
    </>
  );
}
