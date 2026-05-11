import { Switch, Route, Router as WouterRouter, Link, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, useEffect, useRef } from "react";
import NotFound from "@/pages/not-found";
import Home from "./pages/home";
import Report from "./pages/report";
import NewsPage from "./pages/news";
import NewsPostPage from "./pages/news-post";
import AdminLogin from "./pages/admin/login";
import AdminDashboard from "./pages/admin/dashboard";
import ForgotPassword from "./pages/admin/forgot-password";
import ResetPassword from "./pages/admin/reset-password";
import InfoPage from "./pages/info";
import { useGetSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, staleTime: 30000 } }
});

function useDarkMode() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem("theme");
      if (stored) return stored === "dark";
    } catch {}
    return false;
  });
  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    try { localStorage.setItem("theme", isDark ? "dark" : "light"); } catch {}
  }, [isDark]);
  return { isDark, toggle: () => setIsDark(p => !p) };
}

function SunIcon() {
  return (
    <svg className="w-2.5 h-2.5 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
    </svg>
  );
}
function MoonIcon() {
  return (
    <svg className="w-2.5 h-2.5 text-amber-300" fill="currentColor" viewBox="0 0 20 20">
      <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
    </svg>
  );
}

const NAV_LINKS: [string, string][] = [
  ["About", "/about"],
  ["News", "/news"],
  ["Contact", "/contact"],
  ["Privacy", "/privacy"],
];

function Navbar({ isDark, toggleDark }: { isDark: boolean; toggleDark: () => void }) {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { data: settings } = useGetSettings({ query: { queryKey: getGetSettingsQueryKey() } });
  const isAdmin = location.startsWith("/admin");

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-nav">
      <div className="max-w-[480px] mx-auto px-4 h-14 flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 no-underline">
          {settings?.logoUrl ? (
            <img src={settings.logoUrl} alt={settings.siteName || "Logo"} className="h-8 w-8 rounded-xl object-cover icon-shine" />
          ) : (
            <div className="w-8 h-8 rounded-xl btn-red flex items-center justify-center flex-shrink-0 icon-shine">
              <svg className="w-4 h-4" fill="none" stroke="white" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
            </div>
          )}
          <span className="font-bold text-sm text-foreground tracking-tight leading-tight">
            {settings?.siteName || "App Portal"}
          </span>
        </Link>

        {!isAdmin && (
          <nav className="hidden sm:flex items-center gap-1 flex-1 justify-center">
            {NAV_LINKS.map(([label, href]) => (
              <Link key={href} href={href} className="glass-pill px-2.5 py-1 text-xs font-semibold text-foreground no-underline">
                {label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={toggleDark}
            className="w-10 h-5 rounded-full relative transition-all duration-300 flex-shrink-0"
            style={{ background: isDark ? "linear-gradient(135deg,#dc2626,#b91c1c)" : "rgba(0,0,0,0.15)" }}
            aria-label="Toggle dark mode"
          >
            <span
              className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-300 flex items-center justify-center"
              style={{ left: isDark ? "calc(100% - 18px)" : "2px" }}
            >
              {isDark ? <MoonIcon /> : <SunIcon />}
            </span>
          </button>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen(o => !o)}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              aria-label="More options"
            >
              <svg className="w-4 h-4 text-muted-foreground" fill="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="5" r="1.5"/>
                <circle cx="12" cy="12" r="1.5"/>
                <circle cx="12" cy="19" r="1.5"/>
              </svg>
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-10 glass-card shadow-xl min-w-[170px] py-1.5 z-50 overflow-hidden">
                <div className="sm:hidden">
                  {NAV_LINKS.map(([label, href]) => (
                    <Link
                      key={href}
                      href={href}
                      className="block px-4 py-2.5 text-sm text-foreground hover:bg-secondary/60 no-underline transition-colors"
                      onClick={() => setMenuOpen(false)}
                    >
                      {label}
                    </Link>
                  ))}
                  <Link
                    href="/terms"
                    className="block px-4 py-2.5 text-sm text-foreground hover:bg-secondary/60 no-underline transition-colors"
                    onClick={() => setMenuOpen(false)}
                  >
                    Terms
                  </Link>
                  <Link
                    href="/disclaimer"
                    className="block px-4 py-2.5 text-sm text-foreground hover:bg-secondary/60 no-underline transition-colors"
                    onClick={() => setMenuOpen(false)}
                  >
                    Disclaimer
                  </Link>
                  <div className="h-px bg-border/60 mx-3 my-1" />
                </div>
                <Link
                  href="/admin/login"
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-primary hover:bg-primary/5 no-underline transition-colors"
                  onClick={() => setMenuOpen(false)}
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                  </svg>
                  Admin Login
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

const FOOTER_LINKS: [string, string, string][] = [
  ["About Us", "/about", "M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"],
  ["News", "/news", "M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25M16.5 7.5V18a2.25 2.25 0 002.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 002.25 2.25h13.5M6 7.5h3v3H6v-3z"],
  ["Contact Us", "/contact", "M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"],
  ["Privacy Policy", "/privacy", "M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"],
  ["Terms & Conditions", "/terms", "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"],
  ["Disclaimer", "/disclaimer", "M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"],
];

function Footer() {
  const { data: settings } = useGetSettings({ query: { queryKey: getGetSettingsQueryKey() } });
  return (
    <footer className="py-8 px-4">
      <div className="max-w-[480px] mx-auto">
        <div className="glass-card p-5 text-center">
          <div className="flex flex-wrap justify-center gap-2 mb-4">
            {FOOTER_LINKS.map(([label, href, icon]) => (
              <Link key={href} href={href} className="glass-pill px-3.5 py-1.5 text-xs font-semibold text-foreground no-underline flex items-center gap-1.5">
                <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d={icon} />
                </svg>
                {label}
              </Link>
            ))}
          </div>
          <div className="h-px bg-border/50 mb-3.5" />
          <p className="text-xs text-muted-foreground">
            {settings?.copyrightText || `© ${new Date().getFullYear()} App Portal. All Rights Reserved.`}
          </p>
        </div>
      </div>
    </footer>
  );
}

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <main className="pt-14">{children}</main>
      <Footer />
    </div>
  );
}

function Router({ isDark, toggleDark }: { isDark: boolean; toggleDark: () => void }) {
  return (
    <>
      <Navbar isDark={isDark} toggleDark={toggleDark} />
      <Layout>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/report/:slug" component={Report} />
          <Route path="/news" component={NewsPage} />
          <Route path="/news/:id" component={NewsPostPage} />
          <Route path="/admin/login" component={AdminLogin} />
          <Route path="/admin/dashboard" component={AdminDashboard} />
          <Route path="/admin/forgot-password" component={ForgotPassword} />
          <Route path="/admin/reset-password" component={ResetPassword} />
          <Route path="/about"><InfoPage type="about" /></Route>
          <Route path="/contact"><InfoPage type="contact" /></Route>
          <Route path="/privacy"><InfoPage type="privacy" /></Route>
          <Route path="/terms"><InfoPage type="terms" /></Route>
          <Route path="/disclaimer"><InfoPage type="disclaimer" /></Route>
          <Route component={NotFound} />
        </Switch>
      </Layout>
    </>
  );
}

export default function App() {
  const { isDark, toggle } = useDarkMode();
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router isDark={isDark} toggleDark={toggle} />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
