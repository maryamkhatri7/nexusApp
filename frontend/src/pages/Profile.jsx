import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { User, Lock, Shield, Save, CheckCircle, Camera } from 'lucide-react';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('profile');
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    phone: user?.phone || '',
    location: user?.location || '',
    startupName: user?.startupName || '',
    startupStage: user?.startupStage || '',
    industry: user?.industry || '',
    fundingNeeded: user?.fundingNeeded || '',
    investmentRange: user?.investmentRange || { min: 0, max: 0 },
  });

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpDev, setOtpDev] = useState('');

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', profile);
      updateUser(data.user);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirm) return toast.error('Passwords do not match');
    if (passwords.newPassword.length < 6) return toast.error('Minimum 6 characters required');
    setSaving(true);
    try {
      await api.put('/users/change-password', { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      toast.success('Password changed successfully');
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally { setSaving(false); }
  };

  const sendOTP = async () => {
    setOtpLoading(true);
    try {
      const { data } = await api.post('/auth/send-otp');
      setOtpSent(true);      
      toast.success(`Code sent to ${user?.email}. Check your inbox.`);
    } catch (_) { toast.error('Failed to send OTP'); }
    finally { setOtpLoading(false); }
  };

  const verifyOTP = async () => {
    try {
      await api.post('/auth/verify-otp', { otp });
      toast.success('Email verified successfully!');
      updateUser({ ...user, isEmailVerified: true });
      setOtpSent(false); setOtp(''); setOtpDev('');
    } catch (err) { toast.error(err.response?.data?.message || 'Invalid OTP'); }
  };

  const avatarColors = ['bg-teal-600','bg-emerald-600','bg-blue-600','bg-purple-600','bg-rose-600','bg-orange-500'];
  const avatarBg = avatarColors[(user?.name?.charCodeAt(0) || 0) % avatarColors.length];

  const tabs = [
    { id: 'profile', icon: User, label: 'Profile' },
    { id: 'security', icon: Lock, label: 'Security' },
    { id: '2fa', icon: Shield, label: 'Verification' },
  ];

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Profile</h1>
        <p className="text-gray-400 text-sm mt-1">Manage your account settings and preferences</p>
      </div>

      {/* Avatar card */}
      <div className="card flex items-center gap-5">
        <div className="relative">
          <div className={`w-16 h-16 rounded-2xl ${avatarBg} text-white text-2xl font-bold flex items-center justify-center shadow-lg`}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-bold text-navy-900">{user?.name}</h2>
          <p className="text-sm text-gray-400">{user?.email}</p>
          <div className="flex items-center gap-2 mt-1.5">
            <span className={user?.role === 'investor' ? 'badge-investor' : 'badge-entrepreneur'}>{user?.role}</span>
            {user?.isEmailVerified
              ? <span className="text-xs text-teal-600 font-semibold flex items-center gap-1"><CheckCircle size={12} /> Verified</span>
              : <button onClick={() => setTab('2fa')} className="text-xs text-amber-500 font-semibold hover:text-amber-600 underline">Verify email</button>
            }
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-cream-100 p-1.5 rounded-xl border border-cream-200 w-fit">
        {tabs.map(({ id, icon: Icon, label }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === id ? 'bg-white text-teal-700 shadow-sm border border-cream-200' : 'text-gray-400 hover:text-navy-800'
            }`}>
            <Icon size={14} />{label}
          </button>
        ))}
      </div>

      {/* Profile tab */}
      {tab === 'profile' && (
        <form onSubmit={saveProfile} className="card space-y-5">
          <h3 className="font-bold text-navy-900 border-b border-cream-100 pb-3">Personal Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Full name</label>
              <input className="input-field" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} required />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input-field" placeholder="+1 234 567 8900" value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value})} />
            </div>
          </div>
          <div>
            <label className="label">Location</label>
            <input className="input-field" placeholder="City, Country" value={profile.location} onChange={e => setProfile({...profile, location: e.target.value})} />
          </div>
          <div>
            <label className="label">Bio <span className="text-gray-300 font-normal">({profile.bio.length}/500)</span></label>
            <textarea className="input-field resize-none" rows={3} placeholder="Tell others about yourself, your background and goals..." value={profile.bio} onChange={e => setProfile({...profile, bio: e.target.value})} maxLength={500} />
          </div>

          {user?.role === 'entrepreneur' && (
            <div className="space-y-4 pt-2 border-t border-cream-100">
              <h3 className="font-bold text-navy-900">Startup Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Startup name</label>
                  <input className="input-field" placeholder="e.g. MedFlow AI" value={profile.startupName} onChange={e => setProfile({...profile, startupName: e.target.value})} />
                </div>
                <div>
                  <label className="label">Stage</label>
                  <select className="input-field" value={profile.startupStage} onChange={e => setProfile({...profile, startupStage: e.target.value})}>
                    <option value="">Select stage</option>
                    {['idea','mvp','growth','scaling'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Industry</label>
                  <input className="input-field" placeholder="e.g. FinTech, HealthTech" value={profile.industry} onChange={e => setProfile({...profile, industry: e.target.value})} />
                </div>
                <div>
                  <label className="label">Funding needed ($)</label>
                  <input type="number" className="input-field" placeholder="500000" value={profile.fundingNeeded} onChange={e => setProfile({...profile, fundingNeeded: e.target.value})} />
                </div>
              </div>
            </div>
          )}

          {user?.role === 'investor' && (
            <div className="space-y-4 pt-2 border-t border-cream-100">
              <h3 className="font-bold text-navy-900">Investment Preferences</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Min investment ($)</label>
                  <input type="number" className="input-field" value={profile.investmentRange.min} onChange={e => setProfile({...profile, investmentRange: {...profile.investmentRange, min: Number(e.target.value)}})} />
                </div>
                <div>
                  <label className="label">Max investment ($)</label>
                  <input type="number" className="input-field" value={profile.investmentRange.max} onChange={e => setProfile({...profile, investmentRange: {...profile.investmentRange, max: Number(e.target.value)}})} />
                </div>
              </div>
            </div>
          )}

          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
            <Save size={16} />{saving ? 'Saving...' : 'Save changes'}
          </button>
        </form>
      )}

      {/* Security tab */}
      {tab === 'security' && (
        <form onSubmit={changePassword} className="card space-y-4">
          <h3 className="font-bold text-navy-900 border-b border-cream-100 pb-3">Change Password</h3>
          <div>
            <label className="label">Current password</label>
            <input type="password" className="input-field" value={passwords.currentPassword} onChange={e => setPasswords({...passwords, currentPassword: e.target.value})} required />
          </div>
          <div>
            <label className="label">New password</label>
            <input type="password" className="input-field" placeholder="Min. 6 characters" value={passwords.newPassword} onChange={e => setPasswords({...passwords, newPassword: e.target.value})} required />
          </div>
          <div>
            <label className="label">Confirm new password</label>
            <input type="password" className="input-field" value={passwords.confirm} onChange={e => setPasswords({...passwords, confirm: e.target.value})} required />
          </div>
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
            <Lock size={16} />{saving ? 'Updating...' : 'Update password'}
          </button>
        </form>
      )}

      {/* 2FA tab */}
      {tab === '2fa' && (
        <div className="space-y-4">
          <div className="card space-y-5">
            <h3 className="font-bold text-navy-900 border-b border-cream-100 pb-3">Email Verification (OTP)</h3>

            {user?.isEmailVerified ? (
              <div className="flex items-center gap-3 bg-teal-50 border border-teal-200 rounded-xl px-4 py-4">
                <CheckCircle size={20} className="text-teal-600 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-teal-700">Email Verified ✓</p>
                  <p className="text-xs text-teal-500 mt-0.5">{user?.email}</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <p className="text-sm font-semibold text-amber-700">Not verified: {user?.email}</p>
                </div>
                {!otpSent ? (
                  <button onClick={sendOTP} disabled={otpLoading} className="btn-primary flex items-center gap-2">
                    <Shield size={16} />{otpLoading ? 'Sending...' : 'Send OTP to my email'}
                  </button>
                ) : (
                  <div className="space-y-4">
                   
                    <div>
                      <label className="label">Enter OTP code</label>
                      <input
                        className="input-field text-center text-3xl tracking-[0.4em] font-bold py-4"
                        placeholder="000000" maxLength={6} value={otp}
                        onChange={e => setOtp(e.target.value.replace(/\D/g,''))}
                      />
                    </div>
                    <div className="flex gap-3">
                      <button onClick={() => { setOtpSent(false); setOtpDev(''); }} className="btn-secondary flex-1">← Resend</button>
                      <button onClick={verifyOTP} disabled={otp.length !== 6} className="btn-primary flex-1">Verify & Confirm</button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

         
        </div>
      )}
    </div>
  );
}
