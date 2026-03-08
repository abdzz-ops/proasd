import { Layout } from "@/components/Layout";
import { Button, Input, Card } from "@/components/ui";
import { useLogin, useRegister, useAdminLogin } from "@/hooks/use-auth";
import { useState } from "react";
import { useLocation } from "wouter";

export default function Auth() {
  const [tab, setTab] = useState<"login" | "register" | "admin">("login");
  const login = useLogin();
  const register = useRegister();
  const adminLogin = useAdminLogin();
  const [, setLocation] = useLocation();

  const handleAuthSuccess = () => {
    setLocation("/");
  };

  const onLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    login.mutate({
      username: fd.get("username") as string,
      password: fd.get("password") as string,
    }, { onSuccess: handleAuthSuccess });
  };

  const onRegister = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const pwd = fd.get("password") as string;
    const confirmPwd = fd.get("confirmPassword") as string;
    if (pwd !== confirmPwd) {
      alert("Passwords do not match");
      return;
    }
    register.mutate({
      username: fd.get("username") as string,
      email: fd.get("email") as string,
      password: pwd,
    }, { onSuccess: handleAuthSuccess });
  };

  const onAdminLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    adminLogin.mutate({
      username: fd.get("adminUser") as string,
      password: fd.get("adminPassword") as string,
    }, { 
      onSuccess: () => {
        setLocation("/admin");
      }
    });
  };

  return (
    <Layout>
      <div className="max-w-md mx-auto px-4 py-24">
        <Card className="p-8">
          <div className="flex bg-white/5 p-1 rounded-xl mb-8">
            <button
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${tab === "login" ? "bg-primary text-white" : "text-white/50 hover:text-white"}`}
              onClick={() => setTab("login")}
            >
              Login
            </button>
            <button
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${tab === "register" ? "bg-primary text-white" : "text-white/50 hover:text-white"}`}
              onClick={() => setTab("register")}
            >
              Register
            </button>
            <button
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${tab === "admin" ? "bg-destructive text-white" : "text-white/50 hover:text-white"}`}
              onClick={() => setTab("admin")}
            >
              Admin
            </button>
          </div>

          {tab === "login" && (
            <form onSubmit={onLogin} className="space-y-4">
              <h2 className="text-2xl font-bold text-white mb-6">Welcome Back</h2>
              <Input name="username" placeholder="Username" required />
              <Input type="password" name="password" placeholder="Password" required />
              <Button type="submit" className="w-full" isLoading={login.isPending}>Login</Button>
            </form>
          )}

          {tab === "register" && (
            <form onSubmit={onRegister} className="space-y-4">
              <h2 className="text-2xl font-bold text-white mb-6">Create Account</h2>
              <Input name="username" placeholder="Username" required />
              <Input type="email" name="email" placeholder="Email Address" required />
              <Input type="password" name="password" placeholder="Password" required />
              <Input type="password" name="confirmPassword" placeholder="Confirm Password" required />
              <Button type="submit" className="w-full" isLoading={register.isPending}>Register</Button>
            </form>
          )}

          {tab === "admin" && (
            <form onSubmit={onAdminLogin} className="space-y-4">
              <h2 className="text-2xl font-bold text-destructive mb-2">Admin Portal</h2>
              <p className="text-sm text-white/50 mb-6">Enter your admin credentials</p>
              <Input name="adminUser" placeholder="Admin User" required />
              <Input type="password" name="adminPassword" placeholder="Admin Password" required />
              <Button type="submit" className="w-full" variant="danger" isLoading={adminLogin.isPending}>Authenticate</Button>
            </form>
          )}
        </Card>
      </div>
    </Layout>
  );
}
