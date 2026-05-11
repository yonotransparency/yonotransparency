import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useGetApp, useGetDownloadLink, getGetAppQueryKey } from "@workspace/api-client-react";

/* ─── Helpers ─── */
function StarRating({ stars, max = 5 }: { stars?: number | null; max?: number }) {
  if (!stars) return null;
  return (
    <div className="flex gap-1">
      {Array.from({ length: max }).map((_, i) => (
        <svg key={i} className={`w-5 h-5 ${i < stars ? "text-amber-400" : "text-gray-200 dark:text-gray-700"}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

function badgeStyle(badge: string) {
  const b = badge.toLowerCase();
  if (b.includes("verified") || b.includes("safe") || b.includes("trusted"))
    return { bg: "rgba(22,163,74,0.10)", dot: "#16a34a", text: "#15803d", border: "rgba(22,163,74,0.25)" };
  if (b.includes("caution") || b.includes("warn") || b.includes("partial"))
    return { bg: "rgba(234,179,8,0.10)", dot: "#ca8a04", text: "#a16207", border: "rgba(234,179,8,0.3)" };
  if (b.includes("risk") || b.includes("unsafe") || b.includes("danger") || b.includes("avoid"))
    return { bg: "rgba(220,38,38,0.08)", dot: "#dc2626", text: "#b91c1c", border: "rgba(220,38,38,0.2)" };
  return { bg: "rgba(100,116,139,0.10)", dot: "#64748b", text: "#475569", border: "rgba(100,116,139,0.2)" };
}

type FaqItem = { question: string; answer: string };
function parseFaqs(raw?: string | null): FaqItem[] {
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

/* ─── Expanding Section ─── */
function Section({
  icon, label, children, danger = false,
}: {
  icon: React.ReactNode; label: string; children: React.ReactNode; danger?: boolean;
}) {
  return (
    <details className="group">
      <summary
        className="flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl cursor-pointer list-none select-none transition-all"
        style={{
          background: danger
            ? "rgba(220,38,38,0.06)"
            : "var(--glass-bg, rgba(255,255,255,0.55))",
          borderLeft: danger ? "3px solid #dc2626" : "3px solid hsl(var(--primary))",
          border: danger
            ? "1px solid rgba(220,38,38,0.25)"
            : "1px solid hsl(var(--border))",
          borderLeftWidth: "3px",
          borderLeftColor: danger ? "#dc2626" : "hsl(var(--primary))",
        }}
      >
        <span className="flex items-center gap-2.5 font-bold text-sm" style={{ color: danger ? "#dc2626" : "hsl(var(--foreground))" }}>
          <span className="flex-shrink-0" style={{ color: danger ? "#dc2626" : "hsl(var(--primary))" }}>{icon}</span>
          {label}
        </span>
        <svg
          className="w-4 h-4 flex-shrink-0 transition-transform duration-200 group-open:rotate-180"
          style={{ color: danger ? "#dc2626" : "hsl(var(--muted-foreground))" }}
          fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </summary>
      <div className="mt-1 px-4 py-3 rounded-b-2xl text-sm text-foreground leading-relaxed whitespace-pre-wrap"
        style={{ background: danger ? "rgba(220,38,38,0.03)" : "rgba(0,0,0,0.02)", borderLeft: danger ? "3px solid rgba(220,38,38,0.3)" : "3px solid rgba(0,0,0,0.06)" }}>
        {children}
      </div>
    </details>
  );
}

/* ─── Icons ─── */
const IconInfo = <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" /></svg>;
const IconFeatures = <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const IconShield = <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" /></svg>;
const IconRequirements = <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0H3" /></svg>;
const IconWarning = <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>;
const IconFaq = <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" /></svg>;

/* ─── Main Report Page ─── */
export default function Report() {
  const [, params] = useRoute("/report/:slug");
  const slug = params?.slug ?? "";
  const { data: app, isLoading, isError } = useGetApp(slug, {
    query: { queryKey: getGetAppQueryKey(slug), enabled: !!slug }
  });
  const downloadMutation = useGetDownloadLink();
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [showGate, setShowGate] = useState(false);

  if (isLoading) {
    return (
      <div className="mobile-container px-4 py-6 space-y-4">
        <div className="glass-card h-40 animate-pulse bg-muted/40 rounded-2xl" />
        <div className="glass-card h-60 animate-pulse bg-muted/40 rounded-2xl" />
      </div>
    );
  }

  if (isError || !app) {
    return (
      <div className="mobile-container px-4 py-10 text-center">
        <p className="text-lg font-semibold mb-2">App not found</p>
        <Link href="/" className="text-primary text-sm font-semibold">← Back to home</Link>
      </div>
    );
  }

  const bs = badgeStyle(app.transparencyBadge);
  const faqs = parseFaqs((app as any).faqs);

  async function handleRevealDownload() {
    if (downloadUrl) { window.open(downloadUrl, "_blank"); return; }
    setShowGate(true);
  }

  async function handleConfirmDownload() {
    setDownloadLoading(true);
    try {
      const result = await downloadMutation.mutateAsync({ slug });
      setDownloadUrl(result.url);
      setShowGate(false);
      window.open(result.url, "_blank");
    } catch {
      // handled
    } finally {
      setDownloadLoading(false);
    }
  }

  return (
    <div className="mobile-container px-4 py-4 pb-10">
      {/* Back */}
      <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground mb-4 no-underline hover:text-foreground transition-colors">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
        Back
      </Link>

      {/* App Header */}
      <div className="glass-card p-5 mb-4">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-20 h-20 rounded-3xl overflow-hidden icon-shine bg-secondary shadow-lg flex-shrink-0">
            <img
              src={app.iconUrl} alt={app.name} className="w-full h-full object-cover"
              onError={e => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(app.name)}&size=80&background=dc2626&color=fff&bold=true&format=png`; }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-black text-foreground leading-tight mb-1">{app.name}</h1>
            <p className="text-sm text-muted-foreground mb-2">{app.category}</p>
            <div
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold badge-live"
              style={{ background: bs.bg, color: bs.text, border: `1px solid ${bs.border}` }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: bs.dot }} />
              {app.transparencyBadge}
            </div>
          </div>
        </div>
        {(app.stars != null || app.rating != null) && (
          <div className="flex items-center gap-3 py-3 border-t border-border/50">
            {app.stars != null && <StarRating stars={app.stars} />}
            {app.rating != null && <span className="text-2xl font-black text-foreground">{Number(app.rating).toFixed(1)}</span>}
            {app.verdict && <span className="text-xs font-semibold text-muted-foreground">{app.verdict}</span>}
          </div>
        )}
      </div>

      {/* Transparency Review */}
      {app.reviewText && (
        <div className="glass-card p-5 mb-4">
          <h2 className="font-bold text-sm text-foreground mb-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
            Our Transparency Review
          </h2>
          <p className="text-sm text-foreground leading-relaxed">{app.reviewText}</p>
        </div>
      )}

      {/* Download */}
      {app.downloadUrl && (
        <div className="glass-card p-5 mb-4">
          <h2 className="font-bold text-sm text-foreground mb-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Secure Download
          </h2>
          {showGate ? (
            <div className="space-y-3">
              <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl p-3">
                <p className="text-xs text-amber-800 dark:text-amber-300 font-semibold mb-1">Human Verification Required</p>
                <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
                  Please confirm you are a human by clicking the button below to access the download link.
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setShowGate(false)} className="flex-1 py-2.5 rounded-xl text-xs font-semibold border border-border text-foreground hover:bg-secondary/50 transition-colors">Cancel</button>
                <button onClick={handleConfirmDownload} disabled={downloadLoading} className="flex-1 btn-red py-2.5 rounded-xl text-xs font-bold">
                  {downloadLoading ? "Loading..." : "I'm Human — Get Link"}
                </button>
              </div>
            </div>
          ) : (
            <button onClick={handleRevealDownload} className="w-full btn-red py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              {downloadUrl ? "Open Download Link" : "Get Download Link"}
            </button>
          )}
        </div>
      )}

      {/* ── Modular Expanding Sections ── */}
      {((app as any).aboutApp || (app as any).keyFeatures || (app as any).safetyProtocol || (app as any).systemRequirements || (app as any).whyNotDownload || faqs.length > 0) && (
        <div className="space-y-2 mb-4">
          {(app as any).aboutApp && (
            <Section icon={IconInfo} label="About the App">
              {(app as any).aboutApp}
            </Section>
          )}
          {(app as any).keyFeatures && (
            <Section icon={IconFeatures} label="Key Features">
              {(app as any).keyFeatures}
            </Section>
          )}
          {(app as any).safetyProtocol && (
            <Section icon={IconShield} label="Safety Protocol">
              {(app as any).safetyProtocol}
            </Section>
          )}
          {(app as any).systemRequirements && (
            <Section icon={IconRequirements} label="System Requirements">
              {(app as any).systemRequirements}
            </Section>
          )}
          {(app as any).whyNotDownload && (
            <Section icon={IconWarning} label="⚠ Why Not To Download" danger>
              {(app as any).whyNotDownload}
            </Section>
          )}
          {faqs.length > 0 && (
            <Section icon={IconFaq} label="Frequently Asked Questions">
              <div className="space-y-3">
                {faqs.map((faq, i) => (
                  <div key={i} className={i > 0 ? "pt-3 border-t border-border/40" : ""}>
                    <p className="font-bold text-sm text-foreground mb-1">Q: {faq.question}</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">A: {faq.answer}</p>
                  </div>
                ))}
              </div>
            </Section>
          )}
        </div>
      )}

      {/* Meta info */}
      <div className="glass-card p-4">
        <dl className="space-y-2 text-xs">
          <div className="flex justify-between">
            <dt className="text-muted-foreground font-medium">Listed since</dt>
            <dd className="text-foreground font-semibold">{new Date(app.createdAt).toLocaleDateString()}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground font-medium">App ID</dt>
            <dd className="text-foreground font-mono">#{app.serialNumber}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
