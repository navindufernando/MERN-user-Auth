import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { api } from "./api";

function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="auth-page">
      <section className="brand-panel">
        <div className="brand-mark">M</div>
        <div>
          <p className="eyebrow">MERN AUTH</p>
          <h1>One account.<br />Everywhere.</h1>
        </div>
        <p className="brand-copy">Secure, reliable authentication for your next application.</p>
      </section>
      <section className="form-panel">
        <div className="auth-card">
          <header>
            <p className="eyebrow">WELCOME</p>
            <h2>{title}</h2>
            {subtitle && <p className="subtitle">{subtitle}</p>}
          </header>
          {children}
        </div>
      </section>
    </main>
  );
}

function Field({ label, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...props} />
    </label>
  );
}

function Message({ error, success }) {
  if (!error && !success) return null;
  return <p className={error ? "notice error" : "notice success"}>{error || success}</p>;
}

function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api("/auth/signup", { method: "POST", body: JSON.stringify(form) });
      navigate("/verify-email");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <AuthLayout title="Create your account" subtitle="Start building in less than a minute.">
      <form onSubmit={submit}>
        <Field label="Name" name="name" value={form.name} onChange={update} required />
        <Field label="Email" name="email" type="email" value={form.email} onChange={update} required />
        <Field label="Password" name="password" type="password" value={form.password} onChange={update} minLength="8" required />
        <Message error={error} />
        <button className="primary" disabled={loading}>{loading ? "Creating account..." : "Create account"}</button>
      </form>
      <p className="switch">Already have an account? <a href="/login">Sign in</a></p>
    </AuthLayout>
  );
}

function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api("/auth/login", { method: "POST", body: JSON.stringify(form) });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to continue to your account.">
      <form onSubmit={submit}>
        <Field label="Email" name="email" type="email" value={form.email} onChange={update} required />
        <Field label="Password" name="password" type="password" value={form.password} onChange={update} required />
        <Message error={error} />
        <button className="primary" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
      </form>
      <p className="switch"><a href="/forgot-password">Forgot your password?</a></p>
      <p className="switch">New here? <a href="/signup">Create an account</a></p>
    </AuthLayout>
  );
}

function VerifyEmail() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await api("/auth/verify-email", { method: "POST", body: JSON.stringify({ code }) });
      setSuccess("Email verified successfully.");
      setTimeout(() => navigate("/dashboard"), 700);
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <AuthLayout title="Verify your email" subtitle="Enter the six-digit code sent to your email.">
      <form onSubmit={submit}>
        <Field label="Verification code" name="code" value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" pattern="[0-9]{6}" required />
        <Message error={error} success={success} />
        <button className="primary">Verify email</button>
      </form>
    </AuthLayout>
  );
}

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      const data = await api("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <AuthLayout title="Reset your password" subtitle="We’ll send you a secure reset link.">
      <form onSubmit={submit}>
        <Field label="Email" name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Message error={error} success={message} />
        <button className="primary">Send reset link</button>
      </form>
      <p className="switch"><a href="/login">Back to sign in</a></p>
    </AuthLayout>
  );
}

function ResetPassword() {
  const token = window.location.pathname.split("/").pop();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api(`/auth/reset-password/${encodeURIComponent(token)}`, {
        method: "POST",
        body: JSON.stringify({ password }),
      });
      setSuccess("Password updated successfully.");
      setTimeout(() => navigate("/login"), 700);
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <AuthLayout title="Choose a new password" subtitle="Use at least eight characters.">
      <form onSubmit={submit}>
        <Field label="New password" name="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength="8" required />
        <Message error={error} success={success} />
        <button className="primary">Update password</button>
      </form>
    </AuthLayout>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/auth/check-auth")
      .then((data) => setUser(data.user))
      .catch((err) => setError(err.message));
  }, []);
  const logout = async () => {
    await api("/auth/logout", { method: "POST" });
    navigate("/login");
  };
  if (error) return <Navigate to="/login" replace />;
  if (!user) return <main className="loading">Loading account...</main>;
  return (
    <main className="dashboard">
      <nav>
        <div className="nav-brand"><span className="brand-mark small">M</span>MERN AUTH</div>
        <button className="logout" onClick={logout}>Sign out</button>
      </nav>
      <section className="dashboard-card">
        <div className="avatar">{user.name?.charAt(0).toUpperCase()}</div>
        <p className="eyebrow">AUTHENTICATED</p>
        <h1>Welcome, {user.name}</h1>
        <p>{user.email}</p>
        <div className="status"><span /> Account active</div>
      </section>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
