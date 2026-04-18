import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, Calendar, FileText, Users, CreditCard, Award, Target, Activity, ArrowUp, ArrowDown } from 'lucide-react';
import { format, subDays, isAfter } from 'date-fns';

export default function Insights() {
  const { user } = useAuth();
  const [data, setData] = useState({ meetings: [], documents: [], transactions: [], users: [], balance: 0 });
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
          users: uRes.data.users || [],
          balance: pRes.data.balance || 0,
        });
      } catch (_) {}
      finally { setLoading(false); }
    })();
  }, []);

  const last7 = subDays(new Date(), 7);
  const last30 = subDays(new Date(), 30);

  const stats = [
    { label: 'Total Meetings', value: data.meetings.length, icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-50', trend: `+${data.meetings.filter(m => isAfter(new Date(m.createdAt), last7)).length} this week` },
    { label: 'Accepted Meetings', value: data.meetings.filter(m => m.status === 'accepted').length, icon: Award, color: 'text-teal-600', bg: 'bg-teal-50', trend: `${Math.round(data.meetings.length ? data.meetings.filter(m=>m.status==='accepted').length/data.meetings.length*100 : 0)}% acceptance rate` },
    { label: 'Documents', value: data.documents.length, icon: FileText, color: 'text-purple-600', bg: 'bg-purple-50', trend: `${data.documents.filter(d=>d.status==='signed').length} signed` },
    { label: 'Network Size', value: data.users.length, icon: Users, color: 'text-gold-600', bg: 'bg-gold-50', trend: `${data.users.filter(u=>u.role==='investor').length} investors · ${data.users.filter(u=>u.role==='entrepreneur').length} entrepreneurs` },
    { label: 'Balance', value: `$${data.balance.toLocaleString()}`, icon: CreditCard, color: 'text-emerald-600', bg: 'bg-emerald-50', trend: `${data.transactions.filter(t=>t.type==='deposit').length} deposits total` },
    { label: 'Transactions', value: data.transactions.length, icon: Activity, color: 'text-red-500', bg: 'bg-red-50', trend: `${data.transactions.filter(t=>isAfter(new Date(t.createdAt), last30)).length} this month` },
  ];

  // Meeting timeline data (last 7 days)
  const last7Days = Array.from({length:7}, (_, i) => {
    const d = subDays(new Date(), 6-i);
    const dayMeetings = data.meetings.filter(m => {
      const md = new Date(m.scheduledAt);
      return md.toDateString() === d.toDateString();
    });
    return { date: format(d, 'MMM d'), day: format(d, 'EEE'), count: dayMeetings.length };
  });
  const maxCount = Math.max(...last7Days.map(d => d.count), 1);

  // Transaction summary
  const deposits = data.transactions.filter(t=>t.type==='deposit'&&t.status==='completed').reduce((s,t)=>s+t.amount,0);
  const withdrawals = data.transactions.filter(t=>t.type==='withdrawal'&&t.status==='completed').reduce((s,t)=>s+t.amount,0);
  const transfers = data.transactions.filter(t=>t.type==='transfer'&&t.status==='completed').reduce((s,t)=>s+t.amount,0);
  const totalFlow = deposits + withdrawals + transfers || 1;

  // Doc categories
  const catCounts = data.documents.reduce((acc, d) => { acc[d.category] = (acc[d.category]||0)+1; return acc; }, {});
  const catColors = { pitch_deck:'bg-blue-400', term_sheet:'bg-purple-400', nda:'bg-red-400', contract:'bg-amber-400', financial:'bg-emerald-400', other:'bg-gray-400' };
  const catLabels = { pitch_deck:'Pitch Decks', term_sheet:'Term Sheets', nda:'NDAs', contract:'Contracts', financial:'Financials', other:'Other' };

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Insights</h1>
        <p className="text-gray-400 text-sm mt-1">Your activity and platform analytics at a glance</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg, trend }) => (
          <div key={label} className="card hover:shadow-md transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center`}>
                <Icon size={18} className={color} />
              </div>
            </div>
            {loading ? <div className="h-7 w-20 bg-cream-200 rounded animate-pulse mb-1" /> : (
              <p className="text-2xl font-bold text-navy-900">{value}</p>
            )}
            <p className="text-sm text-gray-400 mt-0.5">{label}</p>
            <p className="text-xs text-teal-600 font-medium mt-1">{trend}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Meeting activity chart (7 days) */}
        <div className="card">
          <h2 className="font-bold text-navy-900 mb-5 flex items-center gap-2">
            <Calendar size={16} className="text-teal-600" /> Meeting Activity (7 days)
          </h2>
          <div className="flex items-end gap-3 h-32">
            {last7Days.map(({ date, day, count }) => (
              <div key={date} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-xs font-bold text-teal-600">{count > 0 ? count : ''}</span>
                <div className="w-full flex items-end" style={{ height: '80px' }}>
                  <div
                    className={`w-full rounded-t-lg transition-all ${count > 0 ? 'bg-teal-500 hover:bg-teal-400' : 'bg-cream-100 border border-cream-200'}`}
                    style={{ height: count > 0 ? `${Math.max((count/maxCount)*80, 8)}px` : '8px' }}
                  />
                </div>
                <span className="text-[10px] text-gray-400 font-medium">{day}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-3 text-center">{data.meetings.filter(m => isAfter(new Date(m.scheduledAt), last7)).length} meetings scheduled in the last 7 days</p>
        </div>

        {/* Payment flow */}
        <div className="card">
          <h2 className="font-bold text-navy-900 mb-5 flex items-center gap-2">
            <CreditCard size={16} className="text-teal-600" /> Payment Breakdown
          </h2>
          <div className="space-y-4">
            {[
              { label: 'Total Deposited', amount: deposits, color: 'bg-emerald-500', icon: ArrowDown, iconColor: 'text-emerald-600' },
              { label: 'Total Withdrawn', amount: withdrawals, color: 'bg-red-400', icon: ArrowUp, iconColor: 'text-red-500' },
              { label: 'Total Transferred', amount: transfers, color: 'bg-blue-400', icon: Activity, iconColor: 'text-blue-600' },
            ].map(({ label, amount, color, icon: Icon, iconColor }) => (
              <div key={label}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="flex items-center gap-1.5 text-sm text-gray-600">
                    <Icon size={13} className={iconColor} />{label}
                  </span>
                  <span className="text-sm font-bold text-navy-900">${amount.toLocaleString()}</span>
                </div>
                <div className="w-full h-2 bg-cream-100 rounded-full overflow-hidden">
                  <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${Math.min((amount/totalFlow)*100,100)}%` }} />
                </div>
              </div>
            ))}
            <div className="pt-2 border-t border-cream-100">
              <p className="text-sm text-gray-500">Available Balance</p>
              <p className="text-2xl font-bold text-emerald-600 mt-0.5">${data.balance.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Document breakdown */}
        <div className="card">
          <h2 className="font-bold text-navy-900 mb-5 flex items-center gap-2">
            <FileText size={16} className="text-teal-600" /> Document Types
          </h2>
          {data.documents.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No documents uploaded yet</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(catCounts).map(([cat, count]) => (
                <div key={cat} className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${catColors[cat] || 'bg-gray-400'} shrink-0`} />
                  <span className="text-sm text-gray-600 flex-1">{catLabels[cat] || cat}</span>
                  <span className="text-sm font-bold text-navy-900">{count}</span>
                  <div className="w-24 h-2 bg-cream-100 rounded-full overflow-hidden">
                    <div className={`h-full ${catColors[cat] || 'bg-gray-400'} rounded-full`} style={{ width: `${(count/data.documents.length)*100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Network breakdown */}
        <div className="card">
          <h2 className="font-bold text-navy-900 mb-5 flex items-center gap-2">
            <Users size={16} className="text-teal-600" /> Network Composition
          </h2>
          {data.users.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No network data</p>
          ) : (
            <div className="space-y-4">
              {[
                { role: 'investor', label: 'Investors', color: 'bg-teal-500', badgeClass: 'badge-investor' },
                { role: 'entrepreneur', label: 'Entrepreneurs', color: 'bg-gold-400', badgeClass: 'badge-entrepreneur' },
              ].map(({ role, label, color, badgeClass }) => {
                const count = data.users.filter(u => u.role === role).length;
                const pct = data.users.length ? Math.round(count/data.users.length*100) : 0;
                return (
                  <div key={role}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className={badgeClass}>{label}</span>
                      <span className="text-sm font-bold text-navy-900">{count} <span className="text-gray-400 font-normal text-xs">({pct}%)</span></span>
                    </div>
                    <div className="w-full h-3 bg-cream-100 rounded-full overflow-hidden">
                      <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
              <div className="pt-3 border-t border-cream-100 grid grid-cols-2 gap-3">
                {data.users.slice(0,4).map(u => (
                  <div key={u._id} className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-lg ${u.role==='investor'?'bg-teal-500':'bg-gold-400'} text-white text-xs font-bold flex items-center justify-center shrink-0`}>
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-navy-900 truncate">{u.name}</p>
                      <p className="text-[10px] text-gray-400">{u.location || u.industry || u.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Profile completeness */}
      <div className="card bg-gradient-to-r from-teal-50 to-cream-50 border-teal-100">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Target size={16} className="text-teal-600" />
              <h2 className="font-bold text-navy-900">Profile Completeness</h2>
            </div>
            {(() => {
              const checks = [
                { label: 'Name added', done: !!user?.name },
                { label: 'Bio written', done: !!user?.bio },
                { label: 'Location set', done: !!user?.location },
                { label: 'Email verified', done: !!user?.isEmailVerified },
                { label: user?.role==='entrepreneur' ? 'Startup named' : 'Investment range set', done: user?.role==='entrepreneur' ? !!user?.startupName : !!user?.investmentRange?.max },
              ];
              const done = checks.filter(c=>c.done).length;
              const pct = Math.round(done/checks.length*100);
              return (
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-500">{done} of {checks.length} completed</span>
                      <span className="text-sm font-bold text-teal-700">{pct}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-cream-200 rounded-full overflow-hidden">
                      <div className="h-full bg-teal-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {checks.map(({ label, done }) => (
                      <span key={label} className={`text-xs font-medium px-2.5 py-1 rounded-full border flex items-center gap-1 ${done ? 'bg-teal-50 text-teal-700 border-teal-200' : 'bg-cream-100 text-gray-400 border-cream-200'}`}>
                        {done ? '✓' : '○'} {label}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
}
