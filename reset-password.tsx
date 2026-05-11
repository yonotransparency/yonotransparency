import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useResetPassword } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export default function ResetPassword() {
  const [, navigate] = useLocation();
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const mutation = useResetPassword();
  const { toast } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await mutation.mutateAsync({ data: { token, newPassword } });
      toast({ title: "Password reset!", description: "You can now sign in with your new password." });
      navigate("/admin/login");
    } catch {
      toast({ title: "Failed", description: "Invalid or expired token.", variant: "destructive" });
    }
  }

  return (
    <div className="mobile-container px-4 py-8 flex flex-col items-center min-h-[80vh] justify-center">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-black text-foreground">Set New Password</h1>
          <p className="text-sm text-muted-foreground mt-1">Enter your reset token and new password</p>
        </div>

        <form onSubmit={handleSubmit} className="glass-card p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Reset Token</label>
            <input
              type="text"
              value={token}
              onChange={e => setToken(e.target.value)}
              required
              placeholder="Paste your reset token"
              className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background/50 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              required
              minLength={8}
              placeholder="At least 8 characters"
              className="w-full px-3.5 py-2.5 rounded-xl border border-input bg-background/50 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="w-full btn-red py-3 rounded-xl text-sm font-bold"
          >
            {mutation.isPending ? "Resetting..." : "Reset Password"}
          </button>
          <Link href="/admin/login" className="block text-center text-xs text-muted-foreground hover:text-foreground no-underline">
            ← Back to login
          </Link>
        </form>
      </div>
    </div>
  );
}
