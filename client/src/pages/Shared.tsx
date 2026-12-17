import { useEffect, useState, type FormEvent } from "react";
import { createClient } from "@supabase/supabase-js";
import { useLocation } from "wouter";

const url = import.meta.env.VITE_SUPABASE_URL, key = import.meta.env.VITE_SUPABASE_KEY;
const db = url && key ? createClient(url, key) : null;
type Row = { id: string; taken_on: string; title: string; person: string; note: string; path: string };
const nice = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

// Shrinks photos before upload (saves space and drops location data).
async function shrink(file: File) {
  const img = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = img.width * scale; c.height = img.height * scale;
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return new Promise<Blob>((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error("Could not read photo"))), "image/jpeg", 0.85));
}

export default function Shared({ id }: { id?: string }) {
  const [, go] = useLocation();
  const [data, setData] = useState<{ title: string; memories: Row[] } | null>(null);
  const [msg, setMsg] = useState(id ? "Loading…" : "");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<Row | null>(null);
  const src = (p: string) => db!.storage.from("photos").getPublicUrl(p).data.publicUrl;

  async function load() {
    const { data, error } = await db!.rpc("get_keepsake", { k: id });
    setData(data);
    setMsg(error ? "Could not load this Memory Line. Check the link and refresh." : data ? "" : "This Memory Line was not found.");
  }
  useEffect(() => { if (db && id) load(); }, [id]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    const text = (n: string) => String(f.get(n) ?? "").trim();
    setBusy(true); setMsg("");
    try {
      if (!id) {
        const { data, error } = await db!.rpc("create_keepsake", { t: text("name") });
        if (error) throw error;
        go(`/k/${data}`);
      } else {
        for (const file of f.getAll("photos") as File[]) {
          const path = `${id}/${crypto.randomUUID()}.jpg`;
          const up = await db!.storage.from("photos").upload(path, await shrink(file), { contentType: "image/jpeg" });
          if (up.error) throw up.error;
          const { error } = await db!.rpc("add_memory", { k: id, d: text("date"), t: text("title"), who: text("person"), msg: text("note"), file: path });
          if (error) throw error;
        }
        form.reset(); await load(); setMsg("Added.");
      }
    } catch { setMsg("That didn’t save. Check your connection and try again."); }
    setBusy(false);
  }

  const field = (label: string, name: string, type = "text", max?: number) => <label className="field-label">{label}<input name={name} type={type} maxLength={max} required /></label>;

  return <main className="site-shell"><section className="section-pad" style={{ maxWidth: 960, margin: "0 auto" }}>
    <button className="wordmark" onClick={() => go("/")}>✳ KEEPSAKE</button>
    {!db ? <p>Saving isn’t set up yet. Add the two Supabase settings and rebuild.</p> : <>
      <h2>{id ? data?.title : "Start a Memory Line"}</h2>
      {id && data && <>
        <button className="button button-outline" onClick={() => navigator.clipboard.writeText(location.href).then(() => setMsg("Link copied."), () => setMsg("Copy the link from your address bar."))}>Copy invitation link</button>
        {!data.memories.length && <p>No memories yet. Add the first one below.</p>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 24, margin: "32px 0" }}>
          {data.memories.map(m => <button key={m.id} onClick={() => setOpen(m)} style={{ textAlign: "left" }}><img src={src(m.path)} alt={m.title} loading="lazy" style={{ width: "100%", aspectRatio: "4/5", objectFit: "cover" }} /><b>{m.title}</b><br /><small>{nice(m.taken_on)} · {m.person}</small></button>)}
        </div>
      </>}
      {(!id || data) && <form className="wizard" onSubmit={submit}>
        {id ? <>
          <label className="field-label">PHOTOS<input name="photos" type="file" accept="image/*" multiple required /></label>
          {field("DATE TAKEN", "date", "date")}{field("CAPTION", "title", "text", 120)}{field("YOUR NAME", "person", "text", 60)}
          <label className="field-label">MESSAGE (OPTIONAL)<textarea name="note" rows={2} maxLength={1000} /></label>
        </> : field("NAME YOUR MEMORY LINE", "name", "text", 80)}
        <button className="button button-dark full" disabled={busy}>{busy ? "Saving…" : id ? "Add to Memory Line" : "Create and get link"}</button>
      </form>}
      <p role="status">{msg}</p>
    </>}
  </section>
  {open && <div className="modal-scrim" onClick={() => setOpen(null)}><section className="modal-panel memory-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setOpen(null)} aria-label="Close">×</button><img className="detail-image" src={src(open.path)} alt={open.title} /><div className="detail-copy"><h2>{open.title}</h2><p>{open.note}</p><p>{nice(open.taken_on)} · shared by {open.person}</p></div></section></div>}
  </main>;
}
