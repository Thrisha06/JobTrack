import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Briefcase,
  Check,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import AlertBanner from '../components/common/AlertBanner.jsx';
import { parseApiError } from '../utils/formatters.js';
import {
  getPasswordChecks,
  validateRegisterForm,
} from '../utils/validators.js';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordChecks = getPasswordChecks(values.password);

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

    const validationErrors = validateRegisterForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      setIsSubmitting(true);
      await register({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
      navigate('/dashboard', { replace: true });
    } catch (error) {
      const { message, fieldErrors } = parseApiError(
        error,
        'Unable to create your account. Please try again.'
      );
      setErrors(fieldErrors);
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const checkItem = (met, label) => (
    <li className={`password-check ${met ? 'met' : ''}`}>
      {met ? (
        <Check size={13} aria-hidden="true" />
      ) : (
        <Circle size={10} aria-hidden="true" />
      )}
      <span>{label}</span>
    </li>
  );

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
          <h1>Build a sharper, more structured job search.</h1>
          <p>
            Create your free JobTrack workspace to log applications, compare
            stages, and never lose track of a promising opportunity.
          </p>
          <ul className="auth-feature-list">
            <li className="auth-feature-item">
              <span className="auth-feature-icon" aria-hidden="true">
                <CheckCircle2 size={16} />
              </span>
              <span>Save role details, salary ranges &amp; job links</span>
            </li>
            <li className="auth-feature-item">
              <span className="auth-feature-icon" aria-hidden="true">
                <BarChart3 size={16} />
              </span>
              <span>Instant dashboard metrics powered by MongoDB</span>
            </li>
            <li className="auth-feature-item">
              <span className="auth-feature-icon" aria-hidden="true">
                <ShieldCheck size={16} />
              </span>
              <span>Passwords hashed securely with bcrypt</span>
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
            <h2>Create your account</h2>
            <p>Start organizing your job applications in seconds.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <AlertBanner message={formError} />

            <div className="form-group">
              <label htmlFor="register-name" className="form-label">
                Full name
              </label>
              <div className="input-with-icon">
                <User size={16} className="input-icon-left" aria-hidden="true" />
                <input
                  id="register-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  className={`form-input pad-left ${errors.name ? 'has-error' : ''}`}
                  placeholder="Alex Doe"
                  value={values.name}
                  onChange={handleChange}
                  maxLength={100}
                  required
                />
              </div>
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="register-email" className="form-label">
                Email address
              </label>
              <div className="input-with-icon">
                <Mail size={16} className="input-icon-left" aria-hidden="true" />
                <input
                  id="register-email"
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
              <label htmlFor="register-password" className="form-label">
                Password
              </label>
              <div className="input-with-icon">
                <Lock size={16} className="input-icon-left" aria-hidden="true" />
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`form-input pad-left pad-right ${errors.password ? 'has-error' : ''}`}
                  placeholder="Create a strong password"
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
              <ul className="password-checks" aria-label="Password requirements">
                {checkItem(passwordChecks.length, '8+ characters')}
                {checkItem(passwordChecks.uppercase, 'Uppercase letter')}
                {checkItem(passwordChecks.lowercase, 'Lowercase letter')}
                {checkItem(passwordChecks.number, 'At least 1 number')}
              </ul>
              {errors.password && (
                <span className="form-error">{errors.password}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="register-confirmPassword" className="form-label">
                Confirm password
              </label>
              <div className="input-with-icon">
                <Lock size={16} className="input-icon-left" aria-hidden="true" />
                <input
                  id="register-confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`form-input pad-left ${errors.confirmPassword ? 'has-error' : ''}`}
                  placeholder="Re-enter your password"
                  value={values.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
              {errors.confirmPassword && (
                <span className="form-error">{errors.confirmPassword}</span>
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
              {isSubmitting ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <div className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
