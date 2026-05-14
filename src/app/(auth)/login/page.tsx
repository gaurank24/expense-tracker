import { LockKeyhole, ShieldCheck } from "lucide-react";
import { loginAction } from "@/features/auth/actions/auth-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const params = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-xl border bg-background shadow-sm md:grid-cols-[1fr_420px]">
        <section className="hidden border-r bg-primary p-8 text-primary-foreground md:flex md:flex-col md:justify-between">
          <div>
            <div className="mb-8 flex h-11 w-11 items-center justify-center rounded-lg bg-primary-foreground/15">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <Badge variant="secondary" className="mb-4 bg-primary-foreground/15 text-primary-foreground">RBAC Admin</Badge>
            <h1 className="max-w-md text-3xl font-semibold tracking-normal">Secure operations for roles, users, and expense taxonomy.</h1>
          </div>
          <p className="max-w-md text-sm text-primary-foreground/80">Permission-aware menus, protected routes, and Supabase RLS keep every module behind the right access boundary.</p>
        </section>
        <Card className="rounded-none border-0 shadow-none">
        <CardHeader className="space-y-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <LockKeyhole className="h-5 w-5" />
          </div>
          <div>
            <CardTitle>Admin Login</CardTitle>
            <CardDescription>Sign in to manage roles, users, and catalog data.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form action={loginAction} className="grid gap-4">
            <input type="hidden" name="next" value={params.next ?? "/dashboard"} />
            {params.error ? <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{params.error}</div> : null}
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" autoComplete="email" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" autoComplete="current-password" required />
            </div>
            <Button type="submit" className="w-full">Login</Button>
          </form>
        </CardContent>
      </Card>
      </div>
    </main>
  );
}
