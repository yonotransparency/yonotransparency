import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetAdminMe, useAdminLogout, useChangePassword,
  useListApps, useCreateApp, useUpdateApp, useDeleteApp,
  useGetSettings, useUpdateSettings,
  useListNews, useCreateNewsPost, useUpdateNewsPost, useDeleteNewsPost,
  getListAppsQueryKey, getGetSettingsQueryKey, getListNewsQueryKey
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

/* ─── Auth Guard ─── */
function RequireAuth({ children }: { children: React.ReactNode }) {
  const [, navigate] = useLocation();
  const { data, isLoading, isError } = useGetAdminMe({ query: { retry: false } });
  useEffect(() => {
    if (!isLoading && (isError || !data)) navigate("/admin/login");
  }, [isLoading, isError, data, navigate]);
  if (isLoading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
    </div>
  );
  if (isError || !data) return null;
  return <>{children}</>;
}

/* ─── FAQ types ─── */
type FaqItem = { question: string; answer: string };

/* ─── App Form ─── */
type AppFormData = {
  serialNumber: number; name: string; category: string; iconUrl: string;
  transparencyBadge: string; rating: string; stars: string; verdict: string;
  reviewText: string; downloadUrl: string; metaTitle: string; metaDescription: string;
  aboutApp: string; keyFeatures: string; safetyProtocol: string;
  systemRequirements: string; whyNotDownload: string; faqs: FaqItem[];
};

const BADGE_OPTIONS = ["Verified Safe", "Trusted", "Caution", "Partial Transparency", "High Risk", "Unsafe", "Avoid", "Under Review"];

const emptyAppForm = (): AppFormData => ({
  serialNumber: 1, name: "", category: "", iconUrl: "",
  transparencyBadge: "Verified Safe", rating: "", stars: "",
  verdict: "", reviewText: "", downloadUrl: "", metaTitle: "", metaDescription: "",
  aboutApp: "", keyFeatures: "", safetyProtocol: "",
  systemRequirements: "", whyNotDownload: "", faqs: [],
});

function parseFaqs(raw?: string | null): FaqItem[] {
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

function AppFormModal({ app, onClose, onSave }: { app?: any; onClose: () => void; onSave: (d: any) => void }) {
  const [form, setForm] = useState<AppFormData>(app ? {
    serialNumber: app.serialNumber ?? 1,
    name: app.name ?? "", category: app.category ?? "",
    iconUrl: app.iconUrl ?? "", transparencyBadge: app.transparencyBadge ?? "Verified Safe",
    rating: app.rating != null ? String(app.rating) : "",
    stars: app.stars != null ? String(app.stars) : "",
    verdict: app.verdict ?? "", reviewText: app.reviewText ?? "",
    downloadUrl: app.downloadUrl ?? "", metaTitle: app.metaTitle ?? "",
    metaDescription: app.metaDescription ?? "",
    aboutApp: app.aboutApp ?? "", keyFeatures: app.keyFeatures ?? "",
    safetyProtocol: app.safetyProtocol ?? "", systemRequirements: app.systemRequirements ?? "",
    whyNotDownload: app.whyNotDownload ?? "", faqs: parseFaqs(app.faqs),
  } : emptyAppForm());

  const set = (k: keyof AppFormData, v: any) => setForm(f => ({ ...f, [k]: v }));

  function addFaq() { set("faqs", [...form.faqs, { question: "", answer: "" }]); }
  function removeFaq(i: number) { set("faqs", form.faqs.filter((_, idx) => idx !== i)); }
  function updateFaq(i: number, field: "question" | "answer", val: string) {
    set("faqs", form.faqs.map((faq, idx) => idx === i ? { ...faq, [field]: val } : faq));
  }

  const inp = "w-full px-3 py-2 rounded-xl border border-input bg-background/50 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30";
  const lbl = "block text-[11px] font-semibold text-muted-foreground mb-1";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanFaqs = form.faqs.filter(f => f.question.trim() || f.answer.trim());
    onSave({
      serialNumber: Number(form.serialNumber),
      name: form.name, category: form.category, iconUrl: form.iconUrl,
      transparencyBadge: form.transparencyBadge,
      rating: form.rating ? Number(form.rating) : null,
      stars: form.stars ? Number(form.stars) : null,
      verdict: form.verdict || null, reviewText: form.reviewText || null,
      downloadUrl: form.downloadUrl || null, metaTitle: form.metaTitle || null,
      metaDescription: form.metaDescription || null,
      aboutApp: form.aboutApp || null,
      keyFeatures: form.keyFeatures || null,
      safetyProtocol: form.safetyProtocol || null,
      systemRequirements: form.systemRequirements || null,
      whyNotDownload: form.whyNotDownload || null,
      faqs: cleanFaqs.length ? JSON.stringify(cleanFaqs) : null,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 glass-card w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-b-none sm:rounded-2xl rounded-t-3xl shadow-2xl">

        {/* Header */}
        <div className="sticky top-0 glass-nav px-5 py-4 flex items-center justify-between rounded-t-3xl sm:rounded-t-2xl z-10">
          <h2 className="font-black text-base text-foreground">{app ? "Edit App" : "Add New App"}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary/50 flex items-center justify-center">
            <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">

          {/* ── Core Fields ── */}
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-3">Core Info</p>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className={lbl}>Serial #</label><input type="number" value={form.serialNumber} onChange={e => set("serialNumber", e.target.value)} className={inp} min={1} required /></div>
                <div><label className={lbl}>Stars (1–5)</label><input type="number" value={form.stars} onChange={e => set("stars", e.target.value)} className={inp} min={1} max={5} placeholder="Optional" /></div>
              </div>
              <div><label className={lbl}>App Name *</label><input type="text" value={form.name} onChange={e => set("name", e.target.value)} className={inp} required placeholder="e.g. Signal" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className={lbl}>Category *</label><input type="text" value={form.category} onChange={e => set("category", e.target.value)} className={inp} required placeholder="e.g. Messaging" /></div>
                <div><label className={lbl}>Rating (0–10)</label><input type="number" value={form.rating} onChange={e => set("rating", e.target.value)} className={inp} step="0.1" min={0} max={10} placeholder="Optional" /></div>
              </div>
              <div><label className={lbl}>Icon URL *</label><input type="url" value={form.iconUrl} onChange={e => set("iconUrl", e.target.value)} className={inp} required placeholder="https://..." /></div>
              <div><label className={lbl}>Transparency Badge *</label>
                <select value={form.transparencyBadge} onChange={e => set("transparencyBadge", e.target.value)} className={inp}>
                  {BADGE_OPTIONS.map(b => <option key={b}>{b}</option>)}
                </select>
              </div>
              <div><label className={lbl}>Verdict</label><input type="text" value={form.verdict} onChange={e => set("verdict", e.target.value)} className={inp} placeholder="e.g. Excellent privacy practices" /></div>
              <div><label className={lbl}>Our Transparency Review</label><textarea value={form.reviewText} onChange={e => set("reviewText", e.target.value)} rows={3} className={inp} placeholder="Full transparency review..." /></div>
              <div><label className={lbl}>Download URL</label><input type="url" value={form.downloadUrl} onChange={e => set("downloadUrl", e.target.value)} className={inp} placeholder="https://..." /></div>
            </div>
          </div>

          {/* ── Modular Sections ── */}
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-3">Modular Sections</p>
            <div className="space-y-3">
              <div>
                <label className={lbl}>About the App</label>
                <textarea value={form.aboutApp} onChange={e => set("aboutApp", e.target.value)} rows={3} className={inp} placeholder="Describe the app — what it does, who made it, its mission..." />
              </div>
              <div>
                <label className={lbl}>Key Features</label>
                <textarea value={form.keyFeatures} onChange={e => set("keyFeatures", e.target.value)} rows={3} className={inp} placeholder="List the main features — one per line or as a paragraph..." />
              </div>
              <div>
                <label className={lbl}>Safety Protocol</label>
                <textarea value={form.safetyProtocol} onChange={e => set("safetyProtocol", e.target.value)} rows={3} className={inp} placeholder="Describe security measures, encryption, data handling..." />
              </div>
              <div>
                <label className={lbl}>System Requirements</label>
                <textarea value={form.systemRequirements} onChange={e => set("systemRequirements", e.target.value)} rows={2} className={inp} placeholder="e.g. Android 8+, iOS 14+, 50MB storage..." />
              </div>
              <div>
                <label className={lbl} style={{ color: "#dc2626" }}>⚠ Why Not To Download</label>
                <textarea value={form.whyNotDownload} onChange={e => set("whyNotDownload", e.target.value)} rows={3} className={inp} placeholder="Known risks, concerns, or red flags users should be aware of..." style={{ borderColor: "rgba(220,38,38,0.3)" }} />
              </div>
            </div>
          </div>

          {/* ── SEO ── */}
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-3">SEO (Optional)</p>
            <div className="space-y-3">
              <div><label className={lbl}>SEO Title</label><input type="text" value={form.metaTitle} onChange={e => set("metaTitle", e.target.value)} className={inp} placeholder="Optional" /></div>
              <div><label className={lbl}>SEO Description</label><textarea value={form.metaDescription} onChange={e => set("metaDescription", e.target.value)} rows={2} className={inp} placeholder="Optional" /></div>
            </div>
          </div>

          {/* ── Dynamic FAQ Builder ── */}
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-3">Frequently Asked Questions</p>
            <div className="space-y-3">
              {form.faqs.map((faq, i) => (
                <div key={i} className="p-3 rounded-xl border border-input bg-secondary/20 space-y-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-muted-foreground">Q&A #{i + 1}</span>
                    <button type="button" onClick={() => removeFaq(i)} className="w-6 h-6 rounded-full bg-destructive/10 hover:bg-destructive/20 flex items-center justify-center transition-colors">
                      <svg className="w-3 h-3 text-destructive" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                  <input
                    type="text"
                    value={faq.question}
                    onChange={e => updateFaq(i, "question", e.target.value)}
                    className={inp}
                    placeholder="Question..."
                  />
                  <textarea
                    value={faq.answer}
                    onChange={e => updateFaq(i, "answer", e.target.value)}
                    rows={2}
                    className={inp}
                    placeholder="Answer..."
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={addFaq}
                className="w-full py-2.5 rounded-xl border-2 border-dashed border-primary/40 text-sm font-bold text-primary hover:bg-primary/5 transition-colors flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
                + Add Another Question
              </button>
            </div>
          </div>

          {/* ── Submit ── */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl text-sm font-semibold border border-border hover:bg-secondary/50 transition-colors text-foreground">Cancel</button>
            <button type="submit" className="flex-1 btn-red py-2.5 rounded-xl text-sm font-bold">{app ? "Save Changes" : "Add App"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─── News Form ─── */
type NewsFormData = { title: string; content: string; imageUrl: string; link: string; linkLabel: string; published: boolean };
const emptyNewsForm = (): NewsFormData => ({ title: "", content: "", imageUrl: "", link: "", linkLabel: "", published: true });

function NewsFormModal({ post, onClose, onSave }: { post?: any; onClose: () => void; onSave: (d: any) => void }) {
  const [form, setForm] = useState<NewsFormData>(post ? {
    title: post.title ?? "", content: post.content ?? "", imageUrl: post.imageUrl ?? "",
    link: post.link ?? "", linkLabel: post.linkLabel ?? "", published: post.published ?? true,
  } : emptyNewsForm());
  const set = (k: keyof NewsFormData, v: any) => setForm(f => ({ ...f, [k]: v }));
  const inp = "w-full px-3 py-2 rounded-xl border border-input bg-background/50 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30";
  const lbl = "block text-[11px] font-semibold text-muted-foreground mb-1";

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 glass-card w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-b-none sm:rounded-2xl rounded-t-3xl shadow-2xl">
        <div className="sticky top-0 glass-nav px-5 py-4 flex items-center justify-between rounded-t-3xl sm:rounded-t-2xl z-10">
          <h2 className="font-black text-base text-foreground">{post ? "Edit News Post" : "New News Post"}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-secondary/50 flex items-center justify-center">
            <svg className="w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <form onSubmit={e => {
          e.preventDefault();
          onSave({ title: form.title, content: form.content, imageUrl: form.imageUrl || null, link: form.link || null, linkLabel: form.linkLabel || null, published: form.published });
        }} className="p-5 space-y-4">
          <div><label className={lbl}>Title *</label><input type="text" value={form.title} onChange={e => set("title", e.target.value)} className={inp} required placeholder="Post headline" /></div>
          <div><label className={lbl}>Photo URL</label><input type="url" value={form.imageUrl} onChange={e => set("imageUrl", e.target.value)} className={inp} placeholder="https://..." /></div>
          {form.imageUrl && <img src={form.imageUrl} alt="Preview" className="w-full h-36 object-cover rounded-xl" onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />}
          <div><label className={lbl}>Content *</label><textarea value={form.content} onChange={e => set("content", e.target.value)} rows={6} className={inp} required placeholder="Write your news update here..." /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className={lbl}>Link URL</label><input type="url" value={form.link} onChange={e => set("link", e.target.value)} className={inp} placeholder="https://..." /></div>
            <div><label className={lbl}>Link Label</label><input type="text" value={form.linkLabel} onChange={e => set("linkLabel", e.target.value)} className={inp} placeholder="Read more" /></div>
          </div>
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <div className="relative">
              <input type="checkbox" checked={form.published} onChange={e => set("published", e.target.checked)} className="sr-only" />
              <div className={`w-10 h-5 rounded-full transition-colors ${form.published ? "bg-primary" : "bg-muted"}`} />
              <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${form.published ? "left-5" : "left-0.5"}`} />
            </div>
            <span className="text-sm font-semibold text-foreground">Published</span>
          </label>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl text-sm font-semibold border border-border hover:bg-secondary/50 transition-colors text-foreground">Cancel</button>
            <button type="submit" className="flex-1 btn-red py-2.5 rounded-xl text-sm font-bold">{post ? "Save Changes" : "Publish Post"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─── Settings Panel ─── */
function SettingsPanel() {
  const { data: settings, isLoading } = useGetSettings({ query: { queryKey: getGetSettingsQueryKey() } });
  const updateMutation = useUpdateSettings();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [form, setForm] = useState<any>(null);
  useEffect(() => { if (settings && !form) setForm({ ...settings }); }, [settings]);
  if (isLoading || !form) return <div className="glass-card p-6 animate-pulse h-64" />;
  const set = (k: string, v: string) => setForm((f: any) => ({ ...f, [k]: v }));
  const inp = "w-full px-3 py-2 rounded-xl border border-input bg-background/50 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30";
  const lbl = "block text-[11px] font-semibold text-muted-foreground mb-1";
  const fields: [string, string, string, boolean][] = [
    ["siteName", "Site Name", "App Transparency Portal", true],
    ["tagline", "Tagline", "Independent app reviews", false],
    ["logoUrl", "Logo URL", "https://...", false],
    ["faviconUrl", "Favicon URL", "https://...", false],
    ["copyrightText", "Footer Copyright Text", "© 2025 App Portal", false],
    ["aboutText", "About Page Content", "Tell users about this portal...", false],
    ["contactText", "Contact Page Content", "How can users reach you?", false],
    ["privacyText", "Privacy Policy", "Your privacy policy...", false],
    ["termsText", "Terms & Conditions", "Your terms...", false],
    ["disclaimerText", "Disclaimer", "Your disclaimer...", false],
  ];
  return (
    <form onSubmit={async e => {
      e.preventDefault();
      try {
        await updateMutation.mutateAsync({ data: form });
        queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
        toast({ title: "Settings saved!" });
      } catch { toast({ title: "Failed to save", variant: "destructive" }); }
    }} className="glass-card p-5 space-y-4">
      <h2 className="font-black text-base text-foreground mb-1">Site Settings</h2>
      {fields.map(([key, label, placeholder, required]) => (
        <div key={key}>
          <label className={lbl}>{label}</label>
          {["aboutText","contactText","privacyText","termsText","disclaimerText"].includes(key)
            ? <textarea value={form[key] ?? ""} onChange={e => set(key, e.target.value)} rows={3} className={inp} placeholder={placeholder} />
            : <input type="text" value={form[key] ?? ""} onChange={e => set(key, e.target.value)} required={required} className={inp} placeholder={placeholder} />
          }
        </div>
      ))}
      <button type="submit" disabled={updateMutation.isPending} className="w-full btn-red py-2.5 rounded-xl text-sm font-bold mt-2">
        {updateMutation.isPending ? "Saving..." : "Save Settings"}
      </button>
    </form>
  );
}

/* ─── Account Panel ─── */
function AccountPanel({ adminEmail }: { adminEmail?: string }) {
  const [cur, setCur] = useState(""); const [nw, setNw] = useState(""); const [conf, setConf] = useState("");
  const mutation = useChangePassword();
  const { toast } = useToast();
  const inp = "w-full px-3 py-2 rounded-xl border border-input bg-background/50 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30";
  const lbl = "block text-[11px] font-semibold text-muted-foreground mb-1";
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (nw !== conf) { toast({ title: "Passwords don't match", variant: "destructive" }); return; }
    if (nw.length < 8) { toast({ title: "Password must be at least 8 characters", variant: "destructive" }); return; }
    try {
      await mutation.mutateAsync({ data: { currentPassword: cur, newPassword: nw } });
      toast({ title: "Password changed successfully!" });
      setCur(""); setNw(""); setConf("");
    } catch { toast({ title: "Failed — check your current password", variant: "destructive" }); }
  }
  return (
    <div className="space-y-4">
      <div className="glass-card p-4">
        <p className="text-xs text-muted-foreground mb-0.5">Logged in as</p>
        <p className="text-sm font-bold text-foreground">{adminEmail}</p>
      </div>
      <form onSubmit={handleSubmit} className="glass-card p-5 space-y-4">
        <h2 className="font-black text-base text-foreground mb-1">Change Password</h2>
        <div><label className={lbl}>Current Password</label><input type="password" value={cur} onChange={e => setCur(e.target.value)} required className={inp} placeholder="••••••••" /></div>
        <div><label className={lbl}>New Password</label><input type="password" value={nw} onChange={e => setNw(e.target.value)} required className={inp} placeholder="At least 8 characters" /></div>
        <div><label className={lbl}>Confirm New Password</label><input type="password" value={conf} onChange={e => setConf(e.target.value)} required className={inp} placeholder="Repeat new password" /></div>
        <button type="submit" disabled={mutation.isPending} className="w-full btn-red py-2.5 rounded-xl text-sm font-bold">
          {mutation.isPending ? "Saving..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}

/* ─── Main Dashboard ─── */
export default function AdminDashboard() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: me } = useGetAdminMe();
  const logoutMutation = useAdminLogout();
  const { data: apps, isLoading: appsLoading } = useListApps({ query: { queryKey: getListAppsQueryKey() } });
  const { data: newsPosts, isLoading: newsLoading } = useListNews({ query: { queryKey: getListNewsQueryKey() } });
  const createApp = useCreateApp(); const updateApp = useUpdateApp(); const deleteApp = useDeleteApp();
  const createNews = useCreateNewsPost(); const updateNews = useUpdateNewsPost(); const deleteNews = useDeleteNewsPost();
  const [tab, setTab] = useState<"apps"|"news"|"settings"|"account">("apps");
  const [showAppForm, setShowAppForm] = useState(false); const [editingApp, setEditingApp] = useState<any>(null);
  const [showNewsForm, setShowNewsForm] = useState(false); const [editingNews, setEditingNews] = useState<any>(null);

  async function handleLogout() { await logoutMutation.mutateAsync(); navigate("/admin/login"); }

  async function handleSaveApp(data: any) {
    try {
      if (editingApp) {
        await updateApp.mutateAsync({ slug: editingApp.slug, data });
        toast({ title: "App updated!" });
      } else {
        await createApp.mutateAsync({ data });
        toast({ title: "App added!" });
      }
      queryClient.invalidateQueries({ queryKey: getListAppsQueryKey() });
      setShowAppForm(false); setEditingApp(null);
    } catch { toast({ title: "Save failed", variant: "destructive" }); }
  }

  async function handleDeleteApp(slug: string, name: string) {
    if (!confirm(`Delete "${name}"?`)) return;
    try {
      await deleteApp.mutateAsync({ slug });
      queryClient.invalidateQueries({ queryKey: getListAppsQueryKey() });
      toast({ title: "Deleted" });
    } catch { toast({ title: "Delete failed", variant: "destructive" }); }
  }

  async function handleSaveNews(data: any) {
    try {
      if (editingNews) {
        await updateNews.mutateAsync({ id: editingNews.id, data });
        toast({ title: "Post updated!" });
      } else {
        await createNews.mutateAsync({ data });
        toast({ title: "Post published!" });
      }
      queryClient.invalidateQueries({ queryKey: getListNewsQueryKey() });
      setShowNewsForm(false); setEditingNews(null);
    } catch { toast({ title: "Save failed", variant: "destructive" }); }
  }

  async function handleDeleteNews(id: number, title: string) {
    if (!confirm(`Delete "${title}"?`)) return;
    try {
      await deleteNews.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getListNewsQueryKey() });
      toast({ title: "Deleted" });
    } catch { toast({ title: "Delete failed", variant: "destructive" }); }
  }

  const tabs = [
    { id: "apps", label: "Apps" }, { id: "news", label: "News" },
    { id: "settings", label: "Settings" }, { id: "account", label: "Account" },
  ] as const;

  return (
    <RequireAuth>
      <div className="mobile-container px-4 py-4 pb-10">
        {/* Header */}
        <div className="glass-card p-4 mb-4 flex items-center justify-between">
          <div>
            <h1 className="font-black text-base text-foreground">Admin Dashboard</h1>
            <p className="text-[11px] text-muted-foreground mt-0.5">{me?.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className="glass-pill px-3 py-1.5 text-xs font-semibold text-foreground no-underline">View Site</Link>
            <button onClick={handleLogout} disabled={logoutMutation.isPending} className="glass-pill px-3 py-1.5 text-xs font-semibold text-destructive">Logout</button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 mb-4 p-1 glass-card rounded-2xl">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className="flex-1 py-2 rounded-xl text-xs font-bold transition-all"
              style={tab === t.id ? { background: "hsl(var(--primary))", color: "white" } : { color: "hsl(var(--muted-foreground))" }}
            >{t.label}</button>
          ))}
        </div>

        {/* Apps Tab */}
        {tab === "apps" && (
          <>
            <button onClick={() => { setEditingApp(null); setShowAppForm(true); }} className="w-full btn-red py-3 rounded-xl text-sm font-bold mb-4 flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
              Add New App
            </button>
            {appsLoading
              ? <div className="space-y-3">{[0,1,2].map(i => <div key={i} className="glass-card h-16 animate-pulse bg-muted/40" />)}</div>
              : apps?.length === 0
                ? <div className="glass-card p-8 text-center"><p className="text-sm font-semibold text-foreground">No apps yet</p><p className="text-xs text-muted-foreground mt-1">Add your first app above</p></div>
                : <div className="space-y-3">{apps?.map(app => (
                  <div key={app.id} className="glass-card p-3.5 flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl overflow-hidden icon-shine bg-secondary flex-shrink-0">
                      <img src={app.iconUrl} alt={app.name} className="w-full h-full object-cover"
                        onError={e => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(app.name)}&size=44&background=dc2626&color=fff&bold=true&format=png`; }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm text-foreground truncate">{app.name}</p>
                      <p className="text-[11px] text-muted-foreground">{app.category} · #{app.serialNumber}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => { setEditingApp(app); setShowAppForm(true); }} className="w-8 h-8 rounded-xl bg-secondary/60 hover:bg-secondary flex items-center justify-center transition-colors">
                        <svg className="w-3.5 h-3.5 text-foreground" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" /></svg>
                      </button>
                      <button onClick={() => handleDeleteApp(app.slug, app.name)} className="w-8 h-8 rounded-xl bg-destructive/10 hover:bg-destructive/20 flex items-center justify-center transition-colors">
                        <svg className="w-3.5 h-3.5 text-destructive" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                      </button>
                    </div>
                  </div>
                ))}</div>
            }
          </>
        )}

        {/* News Tab */}
        {tab === "news" && (
          <>
            <button onClick={() => { setEditingNews(null); setShowNewsForm(true); }} className="w-full btn-red py-3 rounded-xl text-sm font-bold mb-4 flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
              New News Post
            </button>
            {newsLoading
              ? <div className="space-y-3">{[0,1,2].map(i => <div key={i} className="glass-card h-20 animate-pulse bg-muted/40" />)}</div>
              : newsPosts?.length === 0
                ? <div className="glass-card p-8 text-center"><p className="text-sm font-semibold text-foreground">No posts yet</p><p className="text-xs text-muted-foreground mt-1">Create your first news post above</p></div>
                : <div className="space-y-3">{newsPosts?.map(post => (
                  <div key={post.id} className="glass-card p-3.5 flex items-start gap-3">
                    {post.imageUrl && <div className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0"><img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" /></div>}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <p className="font-bold text-sm text-foreground truncate leading-tight">{post.title}</p>
                        {!post.published && <span className="flex-shrink-0 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-muted text-muted-foreground">Draft</span>}
                      </div>
                      <p className="text-[11px] text-muted-foreground">{new Date(post.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button onClick={() => { setEditingNews(post); setShowNewsForm(true); }} className="w-8 h-8 rounded-xl bg-secondary/60 hover:bg-secondary flex items-center justify-center transition-colors">
                        <svg className="w-3.5 h-3.5 text-foreground" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" /></svg>
                      </button>
                      <button onClick={() => handleDeleteNews(post.id, post.title)} className="w-8 h-8 rounded-xl bg-destructive/10 hover:bg-destructive/20 flex items-center justify-center transition-colors">
                        <svg className="w-3.5 h-3.5 text-destructive" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                      </button>
                    </div>
                  </div>
                ))}</div>
            }
          </>
        )}

        {tab === "settings" && <SettingsPanel />}
        {tab === "account" && <AccountPanel adminEmail={me?.email} />}
      </div>

      {showAppForm && <AppFormModal app={editingApp} onClose={() => { setShowAppForm(false); setEditingApp(null); }} onSave={handleSaveApp} />}
      {showNewsForm && <NewsFormModal post={editingNews} onClose={() => { setShowNewsForm(false); setEditingNews(null); }} onSave={handleSaveNews} />}
    </RequireAuth>
  );
}
