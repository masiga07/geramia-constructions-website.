
import { useEffect, useState, type FormEvent } from "react";
import { useLocation } from "wouter";
import { Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { useAdminAuth } from "@/_core/hooks/useAdminAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const { login, isAuthenticated } = useAdminAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      setLocation("/admin");
    }
  }, [isAuthenticated, setLocation]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await login(email.trim(), password);
      toast.success("Login successful.");
      setLocation("/admin");
    } catch {
      setError("Invalid email or password. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10">
            <ShieldCheck className="h-8 w-8 text-amber-400" />
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white">
            GERAMIA
          </h1>

          <p className="mt-2 text-sm text-slate-300">
            CONSTRUCTIONS LTD
          </p>

          <p className="mt-5 text-slate-200">
            Administrator Portal
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-7 shadow-2xl">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-white">
              Welcome back
            </h2>

            <p className="mt-1 text-sm text-[#DCE4EE]">
              Sign in to manage your company website.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-200">
                Email address
              </label>

              <Input
                type="email"
                placeholder="admin@geramia.co.ke"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                required
                disabled={isSubmitting}
                className="h-11 border-slate-700 bg-slate-950 text-white placeholder:text-slate-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-200">
                Password
              </label>

              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                  disabled={isSubmitting}
                  className="h-11 border-slate-700 bg-slate-950 pr-11 text-white placeholder:text-slate-400"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={isSubmitting || !email.trim() || !password}
              className="h-11 w-full bg-amber-500 font-semibold text-slate-950 hover:bg-amber-400"
            >
              {isSubmitting ? "Signing in..." : "Sign in"}
              <LockKeyhole className="h-4 w-4" />
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-slate-300">
          Authorized personnel only. Protected administrator access.
        </p>

        <p className="mt-3 text-center text-xs text-slate-300">
          Built on Trust, Driven by Quality.
        </p>

        <footer className="mt-8 border-t border-white/10 pt-6 text-center">
          <p className="text-xs leading-6 text-[#DCE4EE]/70">
            © 2026 Geramia Constructions Ltd. All Rights Reserved.
          </p>

          <p className="mt-1 text-xs leading-6 text-[#DCE4EE]/70">
            Website designed &amp; developed by{" "}
            <span className="font-semibold text-[#DCE4EE]">
              Samuel Masiga.
            </span>
          </p>
        </footer>
      </div>
    </main>
  );
}
