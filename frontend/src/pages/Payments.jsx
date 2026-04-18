import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { CreditCard, ArrowUpRight, ArrowDownLeft, ArrowLeftRight, X, Wallet, Activity, TrendingUp, TrendingDown } from 'lucide-react';
import { format } from 'date-fns';

export default function Payments() {
  const [transactions, setTransactions] = useState([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ amount: '', recipientId: '', description: '' });
  const [users, setUsers] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { fetchHistory(); fetchUsers(); }, []);

  const fetchHistory = async () => {
    try {
      const { data } = await api.get('/payments/history');
      setTransactions(data.transactions || []);
      setBalance(data.balance || 0);
    } catch (_) { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  const fetchUsers = async () => {
    try { const { data } = await api.get('/users'); setUsers(data.users || []); } catch (_) {}
  };

  const openModal = (type) => { setForm({ amount: '', recipientId: '', description: '' }); setModal(type); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const amt = parseFloat(form.amount);
    if (!amt || amt <= 0) return toast.error('Enter a valid amount');
    if (modal === 'deposit' && amt > 1000000) return toast.error('Max deposit: $1,000,000');
    if ((modal === 'withdraw' || modal === 'transfer') && amt > balance)
      return toast.error(`Insufficient balance. Available: $${balance.toLocaleString()}`);
    setSubmitting(true);
    try {
      let res;
      if (modal === 'deposit') res = await api.post('/payments/deposit', { amount: amt });
      else if (modal === 'withdraw') res = await api.post('/payments/withdraw', { amount: amt });
      else res = await api.post('/payments/transfer', { amount: amt, recipientId: form.recipientId, description: form.description });
      setTransactions(prev => [res.data.transaction, ...prev]);
      setBalance(res.data.balance);
      setModal(null);
      toast.success(`${modal.charAt(0).toUpperCase()+modal.slice(1)} successful!`);
    } catch (err) { toast.error(err.response?.data?.message || 'Transaction failed'); }
    finally { setSubmitting(false); }
  };

  const deposited = transactions.filter(t=>t.type==='deposit'&&t.status==='completed').reduce((s,t)=>s+t.amount,0);
  const withdrawn = transactions.filter(t=>t.type==='withdrawal'&&t.status==='completed').reduce((s,t)=>s+t.amount,0);
  const transferred = transactions.filter(t=>t.type==='transfer'&&t.status==='completed').reduce((s,t)=>s+t.amount,0);

  const statusBadge = {
    pending: 'bg-gold-50 text-gold-700 border border-gold-200',
    completed: 'bg-teal-50 text-teal-700 border border-teal-200',
    failed: 'bg-red-50 text-red-700 border border-red-200',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Payments</h1>
        <p className="text-gray-400 text-sm mt-1">Manage your sandbox funds and transactions</p>
      </div>

      {/* Balance hero card */}
      <div className="rounded-2xl p-6 bg-gradient-to-br from-teal-600 to-teal-800 text-white relative overflow-hidden shadow-glow-teal">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.1),transparent)]" />
        <div className="relative flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 text-teal-200 text-sm mb-2">
              <Wallet size={14} /> Available Balance
            </div>
            <p className="text-5xl font-bold">${balance.toLocaleString('en-US', {minimumFractionDigits:2})}</p>
            <p className="text-teal-200 text-sm mt-2">Sandbox — no real money involved</p>
          </div>
          <div className="flex flex-col gap-2">
            <button onClick={() => openModal('deposit')} className="bg-white text-teal-700 font-semibold px-4 py-2 rounded-xl text-sm hover:bg-cream-50 transition-all shadow-md flex items-center gap-2">
              <ArrowDownLeft size={15} /> Deposit
            </button>
            <button onClick={() => openModal('withdraw')} disabled={balance === 0} className="bg-white/20 text-white font-semibold px-4 py-2 rounded-xl text-sm hover:bg-white/30 transition-all flex items-center gap-2 disabled:opacity-40">
              <ArrowUpRight size={15} /> Withdraw
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Deposited', value: deposited, Icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' },
          { label: 'Total Withdrawn', value: withdrawn, Icon: TrendingDown, color: 'text-red-500', bg: 'bg-red-50', border: 'border-red-100' },
          { label: 'Total Transferred', value: transferred, Icon: ArrowLeftRight, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100' },
        ].map(({ label, value, Icon, color, bg, border }) => (
          <div key={label} className={`card border ${border}`}>
            <div className={`w-9 h-9 ${bg} rounded-xl flex items-center justify-center mb-3`}>
              <Icon size={17} className={color} />
            </div>
            <p className={`text-2xl font-bold ${color}`}>${value.toLocaleString()}</p>
            <p className="text-xs text-gray-400 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Action cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { type:'deposit', label:'Deposit', desc:'Add funds to your account', Icon:ArrowDownLeft, color:'text-emerald-600', bg:'bg-emerald-50', hover:'hover:border-emerald-300' },
          { type:'withdraw', label:'Withdraw', desc:'Remove funds from balance', Icon:ArrowUpRight, color:'text-red-500', bg:'bg-red-50', hover:'hover:border-red-300' },
          { type:'transfer', label:'Transfer', desc:'Send funds to another user', Icon:ArrowLeftRight, color:'text-blue-600', bg:'bg-blue-50', hover:'hover:border-blue-300' },
        ].map(({ type, label, desc, Icon, color, bg, hover }) => (
          <button key={type} onClick={() => openModal(type)} className={`card ${hover} text-left transition-all group`}>
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
              <Icon size={19} className={color} />
            </div>
            <p className="font-bold text-navy-900">{label}</p>
            <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
          </button>
        ))}
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed top-0 left-0 right-0 bottom-0 bg-black/40 backdrop-blur-sm z-[999] flex items-center justify-center p-5 " onClick={() => setModal(null)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl border border-cream-200" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-navy-900 capitalize">{modal}</h2>
                {(modal==='withdraw'||modal==='transfer') && (
                  <p className="text-xs text-gray-400 mt-0.5">Balance: <span className="text-emerald-600 font-bold">${balance.toLocaleString()}</span></p>
                )}
              </div>
              <button onClick={() => setModal(null)} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-cream-100 transition-colors"><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Amount (USD)</label>
                <div className="relative">
                  <span className="absolute left-1 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">$</span>
                  <input type="number" className="input-field pl-7" placeholder="0.00" min="1"
                    max={modal==='deposit'?1000000:modal==='withdraw'?balance:undefined}
                    step="0.01" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} required />
                </div>
                {modal==='deposit' && <p className="text-xs text-gray-400 mt-1">Maximum: $1,000,000</p>}
                {modal==='withdraw' && <p className="text-xs text-gray-400 mt-1">Available: ${balance.toLocaleString()}</p>}
              </div>
              {modal==='transfer' && (<>
                <div>
                  <label className="label">Recipient</label>
                  <select className="input-field" value={form.recipientId} onChange={e => setForm({...form, recipientId:e.target.value})} required>
                    <option value="">Select user...</option>
                    {users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.role})</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Note (optional)</label>
                  <input className="input-field" placeholder="Investment transfer..." value={form.description} onChange={e => setForm({...form, description:e.target.value})} />
                </div>
              </>)}
              <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
                <p className="text-xs text-amber-700">⚠ Sandbox mode — no real money is transferred</p>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setModal(null)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={submitting} className="btn-primary flex-1">{submitting?'Processing...':'Confirm'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transaction history */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Activity size={17} className="text-teal-600" />
            <h2 className="font-bold text-navy-900">Transaction History</h2>
          </div>
          <span className="text-xs text-gray-400 bg-cream-100 px-3 py-1 rounded-full">{transactions.length} records</span>
        </div>
        {loading ? (
          <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 bg-cream-100 rounded-xl animate-pulse" />)}</div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-cream-200 rounded-xl">
            <CreditCard size={32} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">No transactions yet</p>
            <p className="text-xs text-gray-300 mt-1">Make your first deposit to get started</p>
          </div>
        ) : (
          <div className="space-y-2">
            {transactions.map(tx => (
              <div key={tx._id} className="flex items-center gap-4 p-4 bg-cream-50 hover:bg-cream-100 rounded-xl transition-colors border border-cream-100">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  tx.type==='deposit'?'bg-emerald-100':tx.type==='withdrawal'?'bg-red-100':'bg-blue-100'}`}>
                  {tx.type==='deposit'?<ArrowDownLeft size={17} className="text-emerald-600"/>:
                   tx.type==='withdrawal'?<ArrowUpRight size={17} className="text-red-500"/>:
                   <ArrowLeftRight size={17} className="text-blue-600"/>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-navy-900 capitalize">
                    {tx.type}{tx.type==='transfer'&&tx.recipient?` → ${tx.recipient.name}`:''}
                  </p>
                  <p className="text-xs text-gray-400">{format(new Date(tx.createdAt), 'MMM d, yyyy · h:mm a')}</p>
                  {tx.description && <p className="text-xs text-gray-400 truncate">{tx.description}</p>}
                </div>
                <div className="text-right shrink-0">
                  <p className={`text-base font-bold ${tx.type==='deposit'?'text-emerald-600':'text-red-500'}`}>
                    {tx.type==='deposit'?'+':'-'}${tx.amount.toLocaleString()}
                  </p>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${statusBadge[tx.status]}`}>{tx.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
