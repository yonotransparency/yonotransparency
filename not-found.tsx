import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="mobile-container px-4 py-10 flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
        <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
      </div>
      <h1 className="text-3xl font-black text-foreground mb-2">404</h1>
      <p className="text-sm text-muted-foreground mb-6">Page not found</p>
      <Link href="/" className="btn-red px-6 py-2.5 rounded-xl text-sm font-bold no-underline inline-block">
        Back to Home
      </Link>
    </div>
  );
}
