import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import Logo from "../components/Logo";
import RingField from "../components/RingField";
import { Button, cn } from "../components/UI";
import { useAuth } from "../lib/auth";
import api, { errMsg } from "../lib/api";

function AuthShell({ eyebrow, title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen bg-paper lg:grid-cols-[1.04fr_0.96fr]">
      {/* Paper column */}
      <div className="flex flex-col px-6 py-6 sm:px-10 lg:px-[clamp(2.5rem,5.5vw,5.5rem)] lg:py-8">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="MockMate home">
            <Logo />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/50 transition hover:text-ink"
          >
            <ArrowLeft size={12} /> Back to home
          </Link>
        </div>

        <div className="my-auto w-full max-w-[430px] py-12 lg:py-10">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink/50">{eyebrow}</p>
          <h1 className="mt-4 font-display text-[clamp(2.3rem,3.7vw,3.2rem)] font-medium leading-[1.01] tracking-[-0.042em] text-ink">
            {title}
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-ink/60">{subtitle}</p>

          <div className="mt-8">{children}</div>
          <p className="mt-6 text-sm text-ink/60">{footer}</p>
        </div>

        <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink/40">
          <span>AI Interview Coach</span>
          <span className="hidden sm:inline">Practice · Score · Improve</span>
        </div>
      </div>

      {/* Ink column */}
      <div className="relative hidden overflow-hidden bg-[#161614] text-paper lg:block">
        <RingField className="absolute inset-0 h-full w-full" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_52%_42%,transparent_0%,rgba(22,22,20,0.16)_42%,rgba(22,22,20,0.78)_100%)]" />
        <div className="grain-dark pointer-events-none absolute inset-0" />

        <div className="absolute left-10 top-9 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/45">
          MockMate / Practice room
        </div>

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#161614] via-[#161614]/85 to-transparent px-10 pb-12 pt-36 xl:px-14">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-paper/50">From the coach</p>
          <p className="mt-3 max-w-[22ch] font-display text-[clamp(1.9rem,2.7vw,2.6rem)] font-medium leading-[1.06] tracking-[-0.035em] text-paper">
            Practice doesn't make perfect. Practising the right way does.
          </p>
        </div>
      </div>
    </div>
  );
}

function PasswordInput({ id, value, onChange, placeholder = "••••••••", autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={cn("input pr-11")}
        required
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink/40 transition hover:bg-ink/[0.05] hover:text-ink"
        aria-label={show ? "Hide password" : "Show password"}
        tabIndex={-1}
      >
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error("Enter your email and password.");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", form);
      login(data);
      toast.success(`Welcome back, ${data.user.name.split(" ")[0]}!`);
      navigate("/dashboard");
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Sign in / 01"
      title="Welcome back."
      subtitle="Sign in to continue your interview practice and pick up where you left off."
      footer={
        <>
          New to MockMate?{" "}
          <Link
            to="/signup"
            className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <div>
          <label className="label" htmlFor="login-email">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            className="input"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            autoComplete="email"
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="login-password">
            Password
          </label>
          <PasswordInput
            id="login-password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            autoComplete="current-password"
          />
        </div>
        <Button type="submit" loading={loading} className="mt-2 w-full" size="lg">
          Sign in <ArrowRight size={15} />
        </Button>
      </form>
    </AuthShell>
  );
}

export function Signup() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.error("Please enter your full name.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) return toast.error("Enter a valid email address.");
    if (form.password.length < 6) return toast.error("Password must be at least 6 characters.");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", { ...form, name: form.name.trim() });
      login(data);
      toast.success(`Welcome to MockMate, ${data.user.name.split(" ")[0]}!`);
      navigate("/dashboard");
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Create account / 02"
      title="Create your account."
      subtitle="Two minutes to set up. Your first mock interview is five minutes away, and the report is yours to keep."
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="signup-name">
            Full name
          </label>
          <input
            id="signup-name"
            className="input"
            placeholder="e.g. Riya Sharma"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            autoComplete="name"
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="signup-email">
            Email
          </label>
          <input
            id="signup-email"
            type="email"
            className="input"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            autoComplete="email"
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="signup-password">
            Password
          </label>
          <PasswordInput
            id="signup-password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            autoComplete="new-password"
          />
          <p className="mt-1.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-ink/45">
            At least 6 characters
          </p>
        </div>
        <Button type="submit" loading={loading} className="mt-2 w-full" size="lg">
          Create account <ArrowRight size={15} />
        </Button>
      </form>
    </AuthShell>
  );
}
