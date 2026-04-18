import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Calendar, FileText, CreditCard, Users, ArrowRight, Clock, Video, TrendingUp, Activity, CheckCircle, AlertCircle, Wallet } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState({ meetings: [], documents: [], transactions: [], users: 0, balance: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [mRes, dRes, pRes, uRes] = await Promise.all([
          api.get('/meetings'), api.get('/documents'),
          api.get('/payments/history'), api.get('/users'),
        ]);
        setData({
          meetings: mRes.data.meetings || [],
          documents: dRes.data.documents || [],
          transactions: pRes.data.transactions || [],
          users: uRes.data.total || 0,
          balance: pRes.data.balance || 0,
        });
      } catch (_) {}
      finally { setLoading(false); }
    })();
  }, []);

  const now = new Date();
  const upcoming = data.meetings.filter(m => new Date(m.scheduledAt) > now && m.status !== 'rejected').slice(0, 4);
  const recentDocs = data.documents.slice(0, 4);
  const recentTx = data.transactions.slice(0, 4);

  const statCards = [
    { label: 'Total Meetings', value: data.meetings.length, icon: Calendar, iconBg: 'bg-blue-50', iconColor: 'text-blue-500', to: '/meetings', trend: '+2 this week' },
    { label: 'Documents', value: data.documents.length, icon: FileText, iconBg: 'bg-purple-50', iconColor: 'text-purple-500', to: '/documents', trend: 'Upload more' },
    { label: 'Balance', value: `$${data.balance.toLocaleString()}`, icon: Wallet, iconBg: 'bg-emerald-50', iconColor: 'text-emerald-500', to: '/payments', trend: 'Sandbox funds' },
    { label: 'Network', value: data.users, icon: Users, iconBg: 'bg-gold-50', iconColor: 'text-gold-600', to: '/discover', trend: 'Members' },
  ];

  const statusStyles = {
    accepted: 'bg-teal-50 text-teal-700 border-teal-200',
    pending: 'bg-gold-50 text-gold-700 border-gold-200',
    rejected: 'bg-red-50 text-red-700 border-red-200',
    completed: 'bg-gray-100 text-gray-600 border-gray-200',
  };

  const Skeleton = ({ h = 'h-12' }) => <div className={`${h} bg-cream-100 rounded-xl animate-pulse`} />;

  return (
    <div className="space-y-8">
      {/* Hero greeting */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-teal-600 to-teal-800 px-8 py-7 text-white">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-1/2 w-40 h-40 bg-white/5 rounded-full translate-y-1/2" />
        <div className="relative flex items-start justify-between flex-wrap gap-4">
          <div>
            <p className="text-teal-200 text-sm font-medium mb-1">Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}</p>
            <h1 className="text-3xl font-bold">{user?.name} 👋</h1>
            <p className="text-teal-200 text-sm mt-1.5">
              {user?.role === 'investor' ? 'Find your next breakthrough investment today.' : 'Your next investor connection is one click away.'}
            </p>
          </div>
          <div className="flex gap-3">
            <Link to="/discover" className="bg-white text-teal-700 font-semibold px-4 py-2 rounded-xl text-sm hover:bg-cream-50 transition-all shadow-md flex items-center gap-2">
              <Users size={15} /> Browse Network
            </Link>
            <Link to="/meetings" className="bg-white/20 text-white font-semibold px-4 py-2 rounded-xl text-sm hover:bg-white/30 transition-all flex items-center gap-2">
              <Calendar size={15} /> Schedule
            </Link>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, iconBg, iconColor, to, trend }) => (
          <Link key={label} to={to} className="card-hover group">
            <div className={`w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center mb-4`}>
              <Icon size={19} className={iconColor} />
            </div>
            {loading ? <Skeleton h="h-7" /> : <p className="text-2xl font-bold text-navy-900">{value}</p>}
            <p className="text-sm text-gray-500 mt-1">{label}</p>
            <p className="text-xs text-teal-600 mt-1 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {trend} <ArrowRight size={10} />
            </p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming meetings */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Calendar size={16} className="text-teal-600" />
              <h2 className="font-bold text-navy-900">Upcoming Meetings</h2>
            </div>
            <Link to="/meetings" className="text-xs text-teal-600 hover:text-teal-500 font-semibold flex items-center gap-1">
              View all <ArrowRight size={11} />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} />)}</div>
          ) : upcoming.length === 0 ? (
            <div className="border-2 border-dashed border-cream-200 rounded-xl py-10 text-center">
              <Calendar size={28} className="text-gray-300 mx-auto mb-2" />
              <p className="text-gray-400 text-sm font-medium">No upcoming meetings</p>
              <Link to="/meetings" className="text-teal-600 text-xs font-semibold mt-1 inline-block hover:underline">Schedule your first meeting →</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {upcoming.map(m => {
                const other = m.organizer._id === user._id ? m.participant : m.organizer;
                return (
                  <div key={m._id} className="flex items-center gap-3 p-3.5 bg-cream-50 rounded-xl border border-cream-100 hover:border-teal-200 transition-colors group">
                    <div className="w-10 h-10 rounded-xl bg-teal-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
                      {other?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-navy-900 truncate">{m.title}</p>
                      <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                        <Clock size={10} /> {format(new Date(m.scheduledAt), 'MMM d · h:mm a')} · with {other?.name}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${statusStyles[m.status] || statusStyles.pending}`}>{m.status}</span>
                      {m.status === 'accepted' && (
                        <Link to={`/video/${m.roomId}`} className="p-2 bg-teal-600 hover:bg-teal-500 rounded-lg transition-colors">
                          <Video size={13} className="text-white" />
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Balance */}
          <div className="card bg-gradient-to-br from-emerald-50 to-teal-50 border-teal-100">
            <div className="flex items-center gap-2 mb-2">
              <Wallet size={15} className="text-teal-600" />
              <span className="text-sm font-semibold text-teal-700">Balance</span>
            </div>
            <p className="text-3xl font-bold text-navy-900">${data.balance.toLocaleString()}</p>
            <p className="text-xs text-gray-400 mt-1">Sandbox environment</p>
            <Link to="/payments" className="mt-3 text-xs text-teal-600 font-semibold flex items-center gap-1 hover:underline">
              Manage payments <ArrowRight size={10} />
            </Link>
          </div>

          {/* Recent transactions */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Activity size={14} className="text-gray-400" />
                <h3 className="text-sm font-bold text-navy-900">Transactions</h3>
              </div>
              <Link to="/payments" className="text-xs text-teal-600 font-semibold">View all</Link>
            </div>
            {loading ? <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} h="h-10" />)}</div>
            : recentTx.length === 0 ? (
              <div className="text-center py-5">
                <CreditCard size={22} className="text-gray-300 mx-auto mb-1" />
                <p className="text-xs text-gray-400">No transactions</p>
                <Link to="/payments" className="text-xs text-teal-600 font-semibold mt-1 inline-block">Make a deposit →</Link>
              </div>
            ) : (
              <div className="space-y-2">
                {recentTx.map(tx => (
                  <div key={tx._id} className="flex items-center justify-between py-2 border-b border-cream-100 last:border-0">
                    <div>
                      <p className="text-xs font-semibold text-navy-900 capitalize">{tx.type}</p>
                      <p className="text-[10px] text-gray-400">{formatDistanceToNow(new Date(tx.createdAt), {addSuffix:true})}</p>
                    </div>
                    <span className={`text-xs font-bold ${tx.type==='deposit'?'text-emerald-600':'text-red-500'}`}>
                      {tx.type==='deposit'?'+':'-'}${tx.amount.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent docs */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FileText size={14} className="text-gray-400" />
                <h3 className="text-sm font-bold text-navy-900">Documents</h3>
              </div>
              <Link to="/documents" className="text-xs text-teal-600 font-semibold">View all</Link>
            </div>
            {loading ? <div className="space-y-2">{[1,2].map(i => <Skeleton key={i} h="h-10" />)}</div>
            : recentDocs.length === 0 ? (
              <div className="text-center py-5">
                <FileText size={22} className="text-gray-300 mx-auto mb-1" />
                <p className="text-xs text-gray-400">No documents</p>
                <Link to="/documents" className="text-xs text-teal-600 font-semibold mt-1 inline-block">Upload one →</Link>
              </div>
            ) : (
              <div className="space-y-2">
                {recentDocs.map(doc => (
                  <div key={doc._id} className="flex items-center gap-2 py-2 border-b border-cream-100 last:border-0">
                    <div className="w-7 h-7 rounded-lg bg-purple-50 flex items-center justify-center shrink-0">
                      <FileText size={12} className="text-purple-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-navy-900 truncate">{doc.title}</p>
                      <p className="text-[10px] text-gray-400">{doc.category?.replace('_',' ')}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CTA Banner */}
      <div className="card border-teal-100 bg-gradient-to-r from-teal-50 to-cream-50">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center">
              <TrendingUp size={18} className="text-teal-600" />
            </div>
            <div>
              <p className="font-bold text-navy-900">{user?.role === 'investor' ? 'Find your next investment' : 'Find your ideal investor'}</p>
              <p className="text-xs text-gray-400 mt-0.5">{user?.role === 'investor' ? 'Browse vetted startups by sector and stage.' : 'Connect with investors matching your vision.'}</p>
            </div>
          </div>
          <Link to="/discover" className="btn-primary flex items-center gap-2 text-sm shrink-0">
            <Users size={15} /> Explore Network <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
