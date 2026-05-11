import { useState, useMemo } from "react";
import { Link } from "wouter";
import { useListApps, getListAppsQueryKey } from "@workspace/api-client-react";

type BadgeColor = {
  bg: string;
  dot: string;
  text: string;
};

function badgeStyle(badge: string): BadgeColor {
  const b = badge.toLowerCase();
  if (b.includes("verified") || b.includes("safe") || b.includes("trusted")) {
    return { bg: "rgba(22,163,74,0.12)", dot: "#16a34a", text: "#15803d" };
  }
  if (b.includes("caution") || b.includes("warn") || b.includes("partial")) {
    return { bg: "rgba(234,179,8,0.12)", dot: "#ca8a04", text: "#a16207" };
  }
  if (b.includes("risk") || b.includes("unsafe") || b.includes("danger") || b.includes("avoid")) {
    return { bg: "rgba(220,38,38,0.10)", dot: "#dc2626", text: "#b91c1c" };
  }
  return { bg: "rgba(100,116,139,0.10)", dot: "#64748b", text: "#475569" };
}

function StarRating({ stars, max = 5 }: { stars?: number | null; max?: number }) {
  if (!stars) return null;
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <svg key={i} className={`w-3 h-3 ${i < stars ? "text-amber-400" : "text-gray-200 dark:text-gray-700"}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

function AppCard({ app }: { app: any }) {
  const bs = badgeStyle(app.transparencyBadge);
  return (
    <Link href={`/report/${app.slug}`} className="block no-underline hover-elevate">
      <div className="glass-card p-4 flex items-center gap-3.5 cursor-pointer transition-all">
        <div className="relative flex-shrink-0">
          <div className="w-14 h-14 rounded-2xl overflow-hidden icon-shine bg-secondary">
            <img
              src={app.iconUrl}
              alt={app.name}
              className="w-full h-full object-cover"
              onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(app.name)}&size=56&background=dc2626&color=fff&bold=true&format=png`; }}
            />
          </div>
          {app.serialNumber && (
            <div className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-primary text-primary-foreground text-[9px] font-black flex items-center justify-center shadow-sm">
              {app.serialNumber}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-bold text-sm text-foreground truncate">{app.name}</h3>
              <p className="text-[11px] text-muted-foreground mt-0.5">{app.category}</p>
            </div>
            <div
              className="flex-shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-full badge-live text-[10px] font-bold"
              style={{ background: bs.bg, color: bs.text }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: bs.dot }} />
              {app.transparencyBadge}
            </div>
          </div>

          <div className="flex items-center gap-3 mt-1.5">
            {app.stars != null && <StarRating stars={app.stars} />}
            {app.rating != null && (
              <span className="text-[11px] font-semibold text-foreground">
                {Number(app.rating).toFixed(1)}
              </span>
            )}
            {app.verdict && (
              <span className="text-[11px] text-muted-foreground truncate max-w-[140px]">{app.verdict}</span>
            )}
          </div>
        </div>

        <svg className="w-4 h-4 text-muted-foreground flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
      </div>
    </Link>
  );
}

const CATEGORIES = ["All", "Finance", "Health", "Social", "Productivity", "Shopping", "Entertainment", "Education", "Utilities", "Other"];

export default function Home() {
  const { data: apps, isLoading } = useListApps({ query: { queryKey: getListAppsQueryKey() } });
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const filtered = useMemo(() => {
    if (!apps) return [];
    return apps.filter(app => {
      const matchCat = category === "All" || app.category === category;
      const q = search.toLowerCase();
      const matchSearch = !q || app.name.toLowerCase().includes(q) || app.category.toLowerCase().includes(q) || (app.verdict ?? "").toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [apps, search, category]);

  const categories = useMemo(() => {
    if (!apps) return CATEGORIES;
    const found = ["All", ...Array.from(new Set(apps.map(a => a.category)))];
    return found;
  }, [apps]);

  return (
    <div className="mobile-container px-4 py-4 pb-6">
      {/* Hero */}
      <div className="text-center py-6 mb-5">
        <div className="inline-flex items-center gap-1.5 glass-pill px-3 py-1 text-xs text-primary font-semibold mb-3">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
          </svg>
          Verified Transparency
        </div>
        <h1 className="text-2xl font-black text-foreground tracking-tight leading-tight">
          App Transparency<br />
          <span className="text-primary">Portal</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-2 max-w-xs mx-auto leading-relaxed">
          Independent reviews & download links for apps you can trust.
        </p>
      </div>

      {/* Search */}
      <div className="relative mb-3">
        <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
        <input
          type="text"
          placeholder="Search apps..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full glass-card pl-10 pr-4 py-2.5 text-sm rounded-2xl border-0 bg-transparent focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground placeholder:text-muted-foreground"
        />
      </div>

      {/* Category filters */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide" style={{ scrollbarWidth: "none" }}>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className="flex-shrink-0 glass-pill px-3.5 py-1.5 text-xs font-semibold text-foreground transition-all"
            style={category === cat ? { background: "hsl(var(--primary))", color: "white", borderColor: "transparent" } : {}}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* App list */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-card p-4 h-[86px] animate-pulse bg-muted/40" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-14 h-14 rounded-2xl bg-muted/40 flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
          </div>
          <p className="text-sm font-semibold text-foreground mb-1">No apps found</p>
          <p className="text-xs text-muted-foreground">Try a different search or category</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(app => <AppCard key={app.id} app={app} />)}
        </div>
      )}
    </div>
  );
}
