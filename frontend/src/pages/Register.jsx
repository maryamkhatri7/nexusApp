import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Lightbulb, TrendingUp, ArrowRight, CheckCircle } from 'lucide-react';

export default function Register() {
  const [params] = useSearchParams();
  const [form, setForm] = useState({ name:'', email:'', password:'', role: params.get('role')||'entrepreneur' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      login(data.token, data.user);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const roles = [
    { value:'entrepreneur', label:'Entrepreneur', sub:'Looking for investment', icon:Lightbulb },
    { value:'investor',     label:'Investor',     sub:'Looking to invest',      icon:TrendingUp },
  ];

  return (
    <div className="auth-page">
      {/* Left panel */}
      <div className="auth-left">
        <Link to="/" className="auth-left-brand">
          <img src="/nexuslogo.jpg" alt="Nexus" className="auth-logo-img" onError={e=>{e.target.style.display='none'}}/>
          <span>Nexus</span>
        </Link>
        <div className="auth-left-body">
          <h2 className="auth-left-h2">Join 8,200+ members<br/>already growing</h2>
          <p className="auth-left-sub">Whether you're raising or investing, Nexus gives you the tools to move fast and close deals.</p>
          <ul className="auth-feature-list">
            {['Free to get started','Verified investor & entrepreneur profiles','Built-in video calls & e-signatures','Real-time meeting scheduler'].map(f=>(
              <li key={f}><CheckCircle size={14} className="text-teal-300 shrink-0"/>{f}</li>
            ))}
          </ul>
        </div>
        <p className="auth-left-footer">© 2025 Nexus Platform</p>
      </div>

      {/* Right panel */}
      <div className="auth-right">
        <div className="auth-form-wrap">
          <div className="auth-mobile-logo">
            <Link to="/" className="auth-mobile-brand">
              <img src="/nexuslogo.jpg" alt="Nexus" className="auth-logo-img-sm" onError={e=>{e.target.style.display='none'}}/>
              <span>Nexus</span>
            </Link>
          </div>

          <h1 className="auth-form-title">Create your account</h1>
          <p className="auth-form-sub">Join the Nexus network — free forever</p>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-field">
              <label className="label">Full name</label>
              <input type="text" className="input-field" placeholder="Your full name"
                value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/>
            </div>
            <div className="auth-field">
              <label className="label">Email address</label>
              <input type="email" className="input-field" placeholder="you@example.com"
                value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/>
            </div>
            <div className="auth-field">
              <label className="label">Password</label>
              <div className="auth-pass-wrap">
                <input type={showPass?'text':'password'} className="input-field" placeholder="Min. 6 characters"
                  value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required/>
                <button type="button" className="auth-pass-toggle" onClick={()=>setShowPass(s=>!s)}>
                  {showPass ? <EyeOff size={16}/> : <Eye size={16}/>}
                </button>
              </div>
            </div>
            {/* Role picker */}
            <div className="auth-field">
              <label className="label">I am a…</label>
              <div className="auth-role-grid">
                {roles.map(({value,label,sub,icon:Icon})=>(
                  <button key={value} type="button" onClick={()=>setForm({...form,role:value})}
                    className={`auth-role-card ${form.role===value?'active':''}`}>
                    <div className={`auth-role-icon ${form.role===value?'active':''}`}>
                      <Icon size={15}/>
                    </div>
                    <p className="auth-role-label">{label}</p>
                    <p className="auth-role-sub">{sub}</p>
                  </button>
                ))}
              </div>
            </div>
            <button type="submit" className="btn-primary auth-submit" disabled={loading}>
              {loading ? 'Creating account…' : <><span>Create account</span><ArrowRight size={15}/></>}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login" className="auth-switch-link">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
