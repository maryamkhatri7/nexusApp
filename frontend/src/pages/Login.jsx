import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Eye, EyeOff, ArrowRight, CheckCircle } from 'lucide-react';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', form);
      login(data.token, data.user);
      toast.success(`Welcome back, ${data.user.name}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      {/* Left panel */}
      <div className="auth-left">
        <Link to="/" className="auth-left-brand">
          <img src="/nexuslogo.jpg" alt="Nexus" className="auth-logo-img" onError={e=>{e.target.style.display='none'}}/>
          <span>Nexus</span>
        </Link>
        <div className="auth-left-body">
          <h2 className="auth-left-h2">Capital meets<br/>innovation here</h2>
          <p className="auth-left-sub">The all-in-one platform for entrepreneurs and investors to meet, collaborate, and close deals.</p>
          <ul className="auth-feature-list">
            {['Smart investor-entrepreneur matching','Built-in video calls & scheduling','Document signing & deal management','Secure payment simulation'].map(f=>(
              <li key={f}><CheckCircle size={14} className="text-teal-300 shrink-0"/>{f}</li>
            ))}
          </ul>
          <div className="auth-left-stats">
            {[{v:'$2.4B+',l:'Capital deployed'},{v:'8,200+',l:'Active members'},{v:'1,400+',l:'Deals closed'},{v:'94%',l:'Success rate'}].map(({v,l})=>(
              <div key={l} className="auth-stat-box">
                <p className="auth-stat-val">{v}</p>
                <p className="auth-stat-label">{l}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="auth-left-footer">© 2025 Nexus Platform</p>
      </div>

      {/* Right panel */}
      <div className="auth-right">
        <div className="auth-form-wrap">
          {/* Mobile logo */}
          <div className="auth-mobile-logo">
            <Link to="/" className="auth-mobile-brand">
              <img src="/nexuslogo.jpg" alt="Nexus" className="auth-logo-img-sm" onError={e=>{e.target.style.display='none'}}/>
              <span>Nexus</span>
            </Link>
          </div>

          <h1 className="auth-form-title">Sign in</h1>
          <p className="auth-form-sub">Welcome back to your account</p>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-field">
              <label className="label">Email address</label>
              <input type="email" className="input-field" placeholder="you@example.com"
                value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/>
            </div>
            <div className="auth-field">
              <label className="label">Password</label>
              <div className="auth-pass-wrap">
                <input type={showPass?'text':'password'} className="input-field" placeholder="••••••••"
                  value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required/>
                <button type="button" className="auth-pass-toggle" onClick={()=>setShowPass(s=>!s)}>
                  {showPass ? <EyeOff size={16}/> : <Eye size={16}/>}
                </button>
              </div>
            </div>
            <button type="submit" className="btn-primary auth-submit" disabled={loading}>
              {loading ? 'Signing in…' : <><span>Sign in</span><ArrowRight size={15}/></>}
            </button>
          </form>

          <p className="auth-switch">
            No account? <Link to="/register" className="auth-switch-link">Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
