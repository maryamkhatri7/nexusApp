import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocation, Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { format, formatDistanceToNow, isPast, isFuture } from 'date-fns';
import { Calendar, Plus, Video, Check, X, Clock, Trash2, Users, Search, ShieldAlert, ShieldCheck, ExternalLink } from 'lucide-react';

export default function Meetings() {
  const { user } = useAuth();
  const location = useLocation();
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', participantId: '', scheduledAt: '', duration: 60 });
  const [submitting, setSubmitting] = useState(false);
  const [tab, setTab] = useState('upcoming');
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState([]);

  // Is current user verified?
  const isVerified = user?.isEmailVerified;

  useEffect(() => { fetchMeetings(); fetchUsers(); }, []);

  useEffect(() => {
    if (location.state?.prefillUser) {
      const u = location.state.prefillUser;
      setForm(f => ({ ...f, participantId: u._id, title: `Meeting with ${u.name}` }));
      setShowForm(true);
    }
  }, [location.state]);

  const fetchMeetings = async () => {
    try {
      const { data } = await api.get('/meetings');
      setMeetings(data.meetings || []);
    } catch { toast.error('Failed to load meetings'); }
    finally { setLoading(false); }
  };

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data.users.filter(u => u._id !== user._id));
    } catch {}
  };

  const handleShowForm = () => {
    if (!isVerified) {
      toast.error('Verify your email to schedule meetings.', { icon: '🔒', duration: 4000 });
      return;
    }
    setShowForm(true);
  };

  const scheduleMeeting = async (e) => {
    e.preventDefault();
    if (!isVerified) return toast.error('Email verification required.');
    setSubmitting(true);
    try {
      const { data } = await api.post('/meetings', form);
      setMeetings(prev => [data.meeting, ...prev]);
      setShowForm(false);
      setForm({ title: '', description: '', participantId: '', scheduledAt: '', duration: 60 });
      toast.success('Meeting scheduled!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to schedule');
    } finally { setSubmitting(false); }
  };

  const updateStatus = async (id, status) => {
    try {
      const { data } = await api.put(`/meetings/${id}/status`, { status });
      setMeetings(meetings.map(m => m._id === id ? data.meeting : m));
      toast.success(`Meeting ${status}`);
    } catch (err) { toast.error(err.response?.data?.message || 'Action failed'); }
  };

  const deleteMeeting = async (id) => {
    if (!confirm('Delete this meeting?')) return;
    try {
      await api.delete(`/meetings/${id}`);
      setMeetings(meetings.filter(m => m._id !== id));
      toast.success('Meeting deleted');
    } catch { toast.error('Delete failed'); }
  };

  const tabs = [
    { id: 'upcoming', label: 'Upcoming', count: meetings.filter(m => isFuture(new Date(m.scheduledAt)) && m.status !== 'rejected' && m.status !== 'cancelled').length },
    { id: 'pending',  label: 'Pending',  count: meetings.filter(m => m.status === 'pending').length },
    { id: 'past',     label: 'Past',     count: meetings.filter(m => isPast(new Date(m.scheduledAt))).length },
    { id: 'all',      label: 'All',      count: meetings.length },
  ];

  const filtered = meetings.filter(m => {
    const matchTab =
      tab === 'all'      ? true :
      tab === 'upcoming' ? isFuture(new Date(m.scheduledAt)) && m.status !== 'rejected' && m.status !== 'cancelled' :
      tab === 'pending'  ? m.status === 'pending' :
      tab === 'past'     ? isPast(new Date(m.scheduledAt)) : true;
    const q = search.toLowerCase();
    const other = m.organizer?._id === user._id ? m.participant : m.organizer;
    const matchSearch = !q || m.title?.toLowerCase().includes(q) || other?.name?.toLowerCase().includes(q);
    return matchTab && matchSearch;
  });

  const statusConfig = {
    pending:   { label: 'Pending',   color: 'bg-amber-50 text-amber-700 border border-amber-200' },
    accepted:  { label: 'Accepted',  color: 'bg-teal-50 text-teal-700 border border-teal-200' },
    rejected:  { label: 'Rejected',  color: 'bg-red-50 text-red-600 border border-red-200' },
    completed: { label: 'Completed', color: 'bg-gray-100 text-gray-500 border border-gray-200' },
    cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-400 border border-gray-200' },
  };

  const avatarColors = ['bg-teal-500','bg-emerald-500','bg-blue-500','bg-purple-500','bg-rose-500','bg-orange-500'];
  const getColor = (name) => avatarColors[(name?.charCodeAt(0)||0) % avatarColors.length];

  const meetingSuggestions = [
    'Seed Round Discussion','Due Diligence Call','Initial Intro Meeting',
    'Term Sheet Review','Product Demo','Portfolio Check-in',
    'Series A Pitch','Follow-up Call','Partnership Discussion',
  ];

  return (
    <div className="meetings-root">
      {/* Header */}
      <div className="meetings-header">
        <div>
          <h1 className="meetings-title">Meetings</h1>
          <p className="meetings-sub">Schedule, manage, and join your meetings</p>
        </div>
        <button onClick={handleShowForm} className={`btn-primary meetings-new-btn${!isVerified ? ' btn-locked' : ''}`}>
          <Plus size={15}/>
          {isVerified ? 'Schedule Meeting' : '🔒 Schedule Meeting'}
        </button>
      </div>

      {/* Verification banner */}
      {!isVerified && (
        <div className="meetings-verify-banner">
          <ShieldAlert size={18} className="text-amber-500 shrink-0"/>
          <div className="flex-1">
            <p className="font-semibold text-amber-800 text-sm">Email verification required to schedule meetings</p>
            <p className="text-amber-600 text-xs mt-0.5">
              Go to your profile to verify your email address. Verified accounts build trust and unlock scheduling.
            </p>
          </div>
          <Link to="/profile" className="meetings-verify-link">
            Verify Now <ExternalLink size={12}/>
          </Link>
        </div>
      )}

      {isVerified && (
        <div className="meetings-verified-badge">
          <ShieldCheck size={14} className="text-teal-500"/>
          <span>Email verified — you can schedule meetings</span>
        </div>
      )}

      {/* Stats */}
      <div className="meetings-stats-grid">
        {[
          { label: 'Total',     val: meetings.length, color: 'text-navy-900' },
          { label: 'Upcoming',  val: meetings.filter(m => isFuture(new Date(m.scheduledAt)) && m.status === 'accepted').length, color: 'text-teal-600' },
          { label: 'Pending',   val: meetings.filter(m => m.status === 'pending').length, color: 'text-amber-600' },
          { label: 'Completed', val: meetings.filter(m => m.status === 'completed' || isPast(new Date(m.scheduledAt))).length, color: 'text-gray-400' },
        ].map(({ label, val, color }) => (
          <div key={label} className="card py-4 text-center">
            <p className={`text-2xl font-bold ${color}`}>{loading ? '—' : val}</p>
            <p className="text-xs text-gray-400 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Schedule form modal */}
      {showForm && isVerified && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 className="text-lg font-bold text-navy-900">Schedule a Meeting</h2>
                <p className="text-xs text-gray-400 mt-0.5">Fill in the details below</p>
              </div>
              <button onClick={() => setShowForm(false)} className="modal-close"><X size={17}/></button>
            </div>
            <div className="modal-body">
              {/* Suggestions */}
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">Quick suggestions</p>
                <div className="flex flex-wrap gap-1.5">
                  {meetingSuggestions.map(s => (
                    <button key={s} type="button" onClick={() => setForm(f => ({...f, title: s}))}
                      className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                        form.title === s ? 'bg-teal-600 text-white border-teal-600' : 'bg-cream-50 text-gray-500 border-cream-200 hover:border-teal-300 hover:text-teal-600'
                      }`}>{s}
                    </button>
                  ))}
                </div>
              </div>
              <form id="meeting-form" onSubmit={scheduleMeeting} className="space-y-4">
                <div>
                  <label className="label">Meeting title</label>
                  <input className="input-field" placeholder="e.g. Seed Round Discussion" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required/>
                </div>
                <div>
                  <label className="label">Participant</label>
                  <select className="input-field" value={form.participantId} onChange={e => setForm({...form, participantId: e.target.value})} required>
                    <option value="">Select a person…</option>
                    {users.map(u => (
                      <option key={u._id} value={u._id}>{u.name} ({u.role}{u.startupName ? ` · ${u.startupName}` : ''})</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Date & Time</label>
                    <input type="datetime-local" className="input-field" value={form.scheduledAt} min={new Date().toISOString().slice(0,16)} onChange={e => setForm({...form, scheduledAt: e.target.value})} required/>
                  </div>
                  <div>
                    <label className="label">Duration</label>
                    <select className="input-field" value={form.duration} onChange={e => setForm({...form, duration: Number(e.target.value)})}>
                      {[15,30,45,60,90,120].map(d => <option key={d} value={d}>{d} minutes</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label">Agenda <span className="text-gray-300 font-normal">(optional)</span></label>
                  <textarea className="input-field resize-none" rows={3} placeholder="What will you discuss?" value={form.description} onChange={e => setForm({...form, description: e.target.value})}/>
                </div>
              </form>
            </div>
            <div className="modal-footer">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button>
              <button type="submit" form="meeting-form" disabled={submitting} className="btn-primary flex-1">
                {submitting ? 'Scheduling…' : 'Schedule Meeting'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search + Tabs */}
      <div className="meetings-controls">
        <div className="meetings-search-wrap">
          <Search size={13} className="meetings-search-icon"/>
          <input type="text" className="input-field pl-9 py-2 text-sm" placeholder="Search meetings…" value={search} onChange={e => setSearch(e.target.value)}/>
        </div>
        <div className="meetings-tabs">
          {tabs.map(({ id, label, count }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`meetings-tab${tab === id ? ' active' : ''}`}>
              {label}
              {count > 0 && <span className={`meetings-tab-count${tab === id ? ' active' : ''}`}>{count}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="card h-24 animate-pulse bg-cream-50"/>)}</div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-16 border-2 border-dashed border-cream-200">
          <Calendar size={40} className="text-gray-300 mx-auto mb-3"/>
          <p className="text-gray-500 font-semibold">No {tab !== 'all' ? tab : ''} meetings found</p>
          <p className="text-gray-300 text-sm mt-1">
            {tab === 'upcoming' ? 'Schedule a meeting using the button above' : 'Try a different tab or search'}
          </p>
          {tab === 'upcoming' && isVerified && (
            <button onClick={() => setShowForm(true)} className="btn-primary mt-4 inline-flex items-center gap-2 text-sm">
              <Plus size={14}/> Schedule your first meeting
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(m => {
            const other = m.organizer?._id === user._id ? m.participant : m.organizer;
            const isOrganizer  = m.organizer?._id === user._id;
            const isParticipant = m.participant?._id === user._id;
            const upcoming = isFuture(new Date(m.scheduledAt));
            const st = statusConfig[m.status] || statusConfig.pending;

            return (
              <div key={m._id} className="meeting-card">
                {/* Date block */}
                <div className="meeting-date-block">
                  <p className="text-xs font-semibold text-teal-500 uppercase">{format(new Date(m.scheduledAt), 'MMM')}</p>
                  <p className="text-2xl font-bold text-teal-700 leading-none">{format(new Date(m.scheduledAt), 'd')}</p>
                  <p className="text-[10px] text-teal-500 mt-0.5">{format(new Date(m.scheduledAt), 'EEE')}</p>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-bold text-navy-900 text-sm">{m.title}</h3>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${st.color}`}>{st.label}</span>
                  </div>
                  <div className="meeting-meta">
                    <span className="flex items-center gap-1.5">
                      <div className={`w-5 h-5 rounded-md ${getColor(other?.name)} text-white text-[10px] font-bold flex items-center justify-center`}>
                        {other?.name?.charAt(0).toUpperCase()}
                      </div>
                      {other?.name} · {isOrganizer ? 'Organizer' : 'Invited'}
                    </span>
                    <span className="flex items-center gap-1"><Clock size={11}/>{format(new Date(m.scheduledAt), 'h:mm a')} · {m.duration} min</span>
                    <span>{upcoming ? formatDistanceToNow(new Date(m.scheduledAt), {addSuffix:true}) : 'Past'}</span>
                  </div>
                  {m.description && <p className="text-xs text-gray-400 mt-1.5 line-clamp-1">{m.description}</p>}
                </div>

                {/* Actions */}
                <div className="meeting-actions">
                  {m.status === 'accepted' && upcoming && (
                    <Link to={`/video/${m.roomId}`} className="meeting-join-btn">
                      <Video size={13}/> Join
                    </Link>
                  )}
                  {isParticipant && m.status === 'pending' && (
                    <>
                      <button onClick={() => updateStatus(m._id, 'accepted')} className="meeting-accept-btn" title="Accept"><Check size={15}/></button>
                      <button onClick={() => updateStatus(m._id, 'rejected')} className="meeting-reject-btn" title="Reject"><X size={15}/></button>
                    </>
                  )}
                  {isOrganizer && (
                    <button onClick={() => deleteMeeting(m._id)} className="meeting-delete-btn" title="Delete"><Trash2 size={15}/></button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
