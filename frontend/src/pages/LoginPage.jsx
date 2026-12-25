import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import AlertBanner from '../components/common/AlertBanner.jsx';
import { parseApiError } from '../utils/formatters.js';
import { validateLoginForm } from '../utils/validators.js';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from?.pathname || '/dashboard';

  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    const validationErrors = validateLoginForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      setIsSubmitting(true);
      await login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
      navigate(redirectPath, { replace: true });
    } catch (error) {
      const { message, fieldErrors } = parseApiError(
        error,
        'Unable to sign in. Please check your credentials.'
      );
      setErrors(fieldErrors);
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-brand-panel" aria-label="JobTrack overview">
        <div className="brand-mark">
          <span className="brand-icon-tile" aria-hidden="true">
            <Briefcase size={18} />
          </span>
          <span>JobTrack</span>
        </div>

        <div className="auth-hero">
          <h1>Organize your job search with clarity and momentum.</h1>
          <p>
            Track every application, monitor interview progress, and turn
            insights into offers — all from one focused workspace.
          </p>
          <ul className="auth-feature-list">
            <li className="auth-feature-item">
              <span className="auth-feature-icon" aria-hidden="true">
                <CheckCircle2 size={16} />
              </span>
              <span>Centralized pipeline from Applied to Offer</span>
            </li>
            <li className="auth-feature-item">
              <span className="auth-feature-icon" aria-hidden="true">
                <BarChart3 size={16} />
              </span>
              <span>Real-time status breakdown &amp; monthly trends</span>
            </li>
            <li className="auth-feature-item">
              <span className="auth-feature-icon" aria-hidden="true">
                <ShieldCheck size={16} />
              </span>
              <span>Private, JWT-secured personal workspace</span>
            </li>
          </ul>
        </div>

        <div className="auth-brand-footer">
          JobTrack · Job Application Management System
        </div>
      </section>

      <main className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-mobile-brand">
            <div className="brand-mark">
              <span className="brand-icon-tile" aria-hidden="true">
                <Briefcase size={18} />
              </span>
              <span>JobTrack</span>
            </div>
          </div>

          <div className="auth-card-header">
            <h2>Welcome back</h2>
            <p>Sign in to your account to manage your job applications.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <AlertBanner message={formError} />

            <div className="form-group">
              <label htmlFor="login-email" className="form-label">
                Email address
              </label>
              <div className="input-with-icon">
                <Mail size={16} className="input-icon-left" aria-hidden="true" />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  className={`form-input pad-left ${errors.email ? 'has-error' : ''}`}
                  placeholder="you@example.com"
                  value={values.email}
                  onChange={handleChange}
                  required
                />
              </div>
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="login-password" className="form-label">
                Password
              </label>
              <div className="input-with-icon">
                <Lock size={16} className="input-icon-left" aria-hidden="true" />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`form-input pad-left pad-right ${errors.password ? 'has-error' : ''}`}
                  placeholder="Enter your password"
                  value={values.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="input-icon-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <span className="form-error">{errors.password}</span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-block"
              disabled={isSubmitting}
            >
              {isSubmitting && (
                <span className="spinner spinner-sm spinner-light" aria-hidden="true" />
              )}
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="auth-switch">
            Don&apos;t have an account? <Link to="/register">Create one</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
