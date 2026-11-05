import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowUpRight, BarChart3, Copy, ExternalLink, LogOut, Plus, QrCode, RefreshCw, ShieldCheck, Trash2, X } from "lucide-react";
import QRCode from "qrcode";
import api from "./api";

const PUBLIC_BASE = (import.meta.env.VITE_PUBLIC_BASE_URL || "http://localhost:5000").replace(/\/$/, "");

function App() {
  const [token, setToken] = useState(localStorage.getItem("nexvo_token"));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("nexvo_user") || "null"));
  const [mode, setMode] = useState("login");
  const [auth, setAuth] = useState({ name: "", email: "", password: "" });
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ title: "", type: "url", destinationUrl: "" });
  const [selected, setSelected] = useState(null);
  const [qrImage, setQrImage] = useState("");

  const totalScans = useMemo(() => items.reduce((sum, item) => sum + (item.totalScans || 0), 0), [items]);

  async function loadItems() {
    if (!token) return;
    setLoading(true);
    try {
      const response = await api.get("/api/qr");
      setItems(response.data.data);
    } catch (error) { setMessage(error.response?.data?.message || "Could not load QR codes."); }
    finally { setLoading(false); }
  }

  useEffect(() => { if (token) loadItems(); }, [token]);

  async function submitAuth(event) {
    event.preventDefault(); setMessage("");
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const response = await api.post(endpoint, auth);
      localStorage.setItem("nexvo_token", response.data.token);
      localStorage.setItem("nexvo_user", JSON.stringify(response.data.user));
      setToken(response.data.token); setUser(response.data.user);
    } catch (error) { setMessage(error.response?.data?.message || "Authentication failed."); }
  }

  function logout() {
    localStorage.removeItem("nexvo_token"); localStorage.removeItem("nexvo_user");
    setToken(null); setUser(null); setItems([]);
  }

  async function createQR(event) {
    event.preventDefault(); setMessage("");
    try {
      const response = await api.post("/api/qr", form);
      setItems(old => [response.data.data, ...old]);
      setSelected(response.data.data); setQrImage(response.data.data.image);
      setShowCreate(false); setForm({ title: "", type: "url", destinationUrl: "" });
      setMessage("QR code created successfully.");
    } catch (error) { setMessage(error.response?.data?.message || "Could not create QR."); }
  }

  async function openQR(item) {
    setSelected(item);
    const url = `${PUBLIC_BASE}/q/${item.qrId}`;
    setQrImage(await QRCode.toDataURL(url, { width: 480, margin: 2, errorCorrectionLevel: "H" }));
  }

  async function saveEdit(event) {
    event.preventDefault();
    try {
      const response = await api.patch(`/api/qr/${selected._id}`, {
        title: selected.title, destinationUrl: selected.destinationUrl
      });
      setItems(old => old.map(item => item._id === selected._id ? { ...item, ...response.data.data } : item));
      setMessage("QR details updated. The printed QR URL remains unchanged.");
    } catch (error) { setMessage(error.response?.data?.message || "Update failed."); }
  }

  async function toggleQR(item) {
    try {
      const response = await api.patch(`/api/qr/${item._id}`, { isActive: !item.isActive });
      setItems(old => old.map(x => x._id === item._id ? { ...x, ...response.data.data } : x));
      if (selected?._id === item._id) setSelected(response.data.data);
    } catch (error) { setMessage(error.response?.data?.message || "Could not update QR status."); }
  }

  async function copyText(value) {
    try { await navigator.clipboard.writeText(value); setMessage("Copied to clipboard."); }
    catch { setMessage("Clipboard access unavailable. Copy the URL manually."); }
  }

  if (!token) return <div className="auth-shell">
    <div className="auth-card">
      <Brand />
      <div className="eyebrow">DYNAMIC QR PLATFORM</div>
      <h1>{mode === "login" ? "Welcome back" : "Create your workspace"}</h1>
      <p className="muted">Create, manage and track all your business QR codes in one place.</p>
      <form onSubmit={submitAuth} className="form-stack">
        {mode === "register" && <label>Your name<input required minLength="2" value={auth.name} onChange={e => setAuth({ ...auth, name: e.target.value })} placeholder="Business owner name" /></label>}
        <label>Email address<input required type="email" value={auth.email} onChange={e => setAuth({ ...auth, email: e.target.value })} placeholder="you@example.com" /></label>
        <label>Password<input required minLength="8" type="password" value={auth.password} onChange={e => setAuth({ ...auth, password: e.target.value })} placeholder="At least 8 characters" /></label>
        <button className="primary full" type="submit">{mode === "login" ? "Sign in" : "Create account"}</button>
      </form>
      {message && <p className="notice">{message}</p>}
      <p className="switch-auth">{mode === "login" ? "New to NEXVO?" : "Already have an account?"} <button className="text-button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setMessage(""); }}>{mode === "login" ? "Create account" : "Sign in"}</button></p>
      <p className="tiny muted">By continuing, you agree to use the service responsibly. Add your legal terms and privacy policy before public launch.</p>
    </div>
  </div>;

  return <div className="app-shell">
    <aside className="sidebar">
      <Brand />
      <div className="workspace-label">WORKSPACE</div>
      <div className="nav-item active"><QrCode size={18}/> QR Codes</div>
      <div className="nav-item"><BarChart3 size={18}/> Analytics <span className="soon">BASIC</span></div>
      <div className="sidebar-bottom"><div className="user-chip"><div className="avatar">{user?.name?.[0]?.toUpperCase() || "N"}</div><div><strong>{user?.name}</strong><small>{user?.email}</small></div></div><button className="logout" onClick={logout}><LogOut size={17}/> Sign out</button></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><div><div className="eyebrow">OVERVIEW</div><h1>QR code workspace</h1><p className="muted">Manage every customer touchpoint from one dashboard.</p></div><button className="primary" onClick={() => setShowCreate(true)}><Plus size={18}/> Create QR code</button></header>
      {message && <div className="notice notice-row">{message}<button onClick={() => setMessage("")}><X size={15}/></button></div>}
      <section className="stats-grid">
        <Stat icon={<QrCode/>} label="Total QR codes" value={items.length}/>
        <Stat icon={<Activity/>} label="Total scans" value={totalScans}/>
        <Stat icon={<ShieldCheck/>} label="Active QR codes" value={items.filter(x => x.isActive).length}/>
      </section>
      <section className="panel">
        <div className="panel-heading"><div><h2>Your QR codes</h2><p className="muted">Update a destination without changing the printed QR code.</p></div><button className="icon-button" onClick={loadItems} title="Refresh"><RefreshCw size={17}/></button></div>
        {loading ? <div className="empty">Loading your QR codes…</div> : items.length === 0 ? <div className="empty"><div className="empty-icon"><QrCode size={28}/></div><h3>No QR codes yet</h3><p>Create your first dynamic QR code to get started.</p><button className="primary" onClick={() => setShowCreate(true)}><Plus size={17}/> Create your first QR</button></div> :
          <div className="table-wrap"><table><thead><tr><th>NAME</th><th>TYPE</th><th>SCANS</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{items.map(item => <tr key={item._id}><td><strong>{item.title}</strong><small className="table-sub">{item.qrId}</small></td><td><span className="type-pill">{item.type}</span></td><td>{item.totalScans || 0}</td><td><span className={item.isActive ? "status active-status" : "status inactive-status"}>{item.isActive ? "Active" : "Paused"}</span></td><td><div className="actions"><button className="small-button" onClick={() => openQR(item)}>View</button><button className="small-button" onClick={() => toggleQR(item)}>{item.isActive ? "Pause" : "Activate"}</button></div></td></tr>)}</tbody></table></div>}
      </section>
      <footer>© {new Date().getFullYear()} NEXVO Technology <span>Dynamic QR made simple.</span></footer>
    </main>

    {showCreate && <Modal title="Create a dynamic QR code" close={() => setShowCreate(false)}>
      <form onSubmit={createQR} className="form-stack">
        <label>QR title<input required maxLength="100" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Store Google Review" /></label>
        <label>QR type<select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}><option value="url">Website URL</option><option value="google-review">Google Review</option><option value="whatsapp">WhatsApp</option><option value="custom">Other / Custom</option></select></label>
        <label>Destination URL<input required type="url" value={form.destinationUrl} onChange={e => setForm({ ...form, destinationUrl: e.target.value })} placeholder="https://example.com" /></label>
        <p className="field-hint">Use a full https:// URL. You can change this destination later without reprinting the QR.</p>
        <button className="primary full" type="submit"><Plus size={17}/> Generate QR code</button>
      </form>
    </Modal>}

    {selected && <Modal title="QR code details" close={() => { setSelected(null); setQrImage(""); }}>
      <div className="qr-detail">
        {qrImage && <img className="qr-preview" src={qrImage} alt="Generated QR code"/>}
        <div className="short-url">{PUBLIC_BASE}/q/{selected.qrId}</div>
        <button className="secondary full" onClick={() => copyText(`${PUBLIC_BASE}/q/${selected.qrId}`)}><Copy size={16}/> Copy QR link</button>
        {qrImage && <a className="download-link" href={qrImage} download={`nexvo-${selected.qrId}.png`}>Download QR as PNG <ArrowUpRight size={15}/></a>}
      </div>
      <form onSubmit={saveEdit} className="form-stack edit-form">
        <label>QR title<input required value={selected.title} onChange={e => setSelected({ ...selected, title: e.target.value })}/></label>
        <label>Destination URL<input required type="url" value={selected.destinationUrl} onChange={e => setSelected({ ...selected, destinationUrl: e.target.value })}/></label>
        <button className="primary full" type="submit">Save changes</button>
      </form>
      <p className="field-hint">Scans: {selected.totalScans || 0}. QR identifier: {selected.qrId}</p>
    </Modal>}
  </div>;
}

function Brand() { return <div className="brand"><div className="brand-mark"><QrCode size={22}/></div><div><strong>NEXVO</strong><small>DYNAMIC QR</small></div></div>; }
function Stat({ icon, label, value }) { return <div className="stat-card"><div className="stat-icon">{icon}</div><div><p>{label}</p><strong>{value.toLocaleString("en-IN")}</strong></div></div>; }
function Modal({ title, close, children }) { return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) close(); }}><div className="modal"><div className="modal-head"><h2>{title}</h2><button className="icon-button" onClick={close}><X size={18}/></button></div>{children}</div></div>; }

export default App;
