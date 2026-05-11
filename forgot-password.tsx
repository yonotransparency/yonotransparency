import { useState } from "react";
import { Link } from "wouter";
import { useForgotPassword } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const mutation = useForgotPassword();
  const { toast } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await mutation.mutateAsync({ data: { email } });
      setSent(true);
    } catch {
      toast({ title: "Error", description: "Something went wrong. Please try again.", variant: "destructive" });
    }
  }

  return (
    <div className="mobile-container px-4 py-8 flex flex-col items-center min-h-[80vh] justify-center">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-black text-foreground">Reset Password</h1>
          <p className="text-sm text-muted-foreground mt-1">Enter your admin email</p>
        </div>

        {sent ? (
          <div className="glass-card p-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-foreground">Check server logs for the reset token</p>
            <p className="text-xs text-muted-foreground">Use the token at /admin/reset-password</p>
            <Link href="/admin/login" className="block text-sm text-primary font-semibold no-underline hover:underline">
              Back to login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="glass-card p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="admin@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background/50 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="w-full btn-red py-3 rounded-xl text-sm font-bold"
            >
              {mutation.isPending ? "Sending..." : "Send Reset Link"}
            </button>
            <Link href="/admin/login" className="block text-center text-xs text-muted-foreground hover:text-foreground no-underline">
              ← Back to login
            </Link>
          </form>
        )}
      </div>
    </div>
  );
}
