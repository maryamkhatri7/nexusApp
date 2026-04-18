import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Users, MapPin, Briefcase, TrendingUp, Calendar, DollarSign, Tag, SlidersHorizontal, X, ChevronDown } from 'lucide-react';

const AMOUNT_RANGES = [
  { label: 'Any Amount', min: 0, max: Infinity },
  { label: 'Under $50K',  min: 0,      max: 50000 },
  { label: '$50K–$200K', min: 50000,   max: 200000 },
  { label: '$200K–$500K',min: 200000,  max: 500000 },
  { label: '$500K–$1M',  min: 500000,  max: 1000000 },
  { label: '$1M–$5M',    min: 1000000, max: 5000000 },
  { label: 'Over $5M',   min: 5000000, max: Infinity },
];

const STAGES = ['','idea','mvp','growth','scaling'];
const STAGE_LABELS = { '': 'Any Stage', idea: 'Idea', mvp: 'MVP', growth: 'Growth', scaling: 'Scaling' };

export default function Discover() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [amountRange, setAmountRange] = useState(0);         // index into AMOUNT_RANGES
  const [stageFilter, setStageFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [customMin, setCustomMin] = useState('');
  const [customMax, setCustomMax] = useState('');
  const [useCustom, setUseCustom] = useState(false);

  useEffect(() => { fetchUsers(); }, [roleFilter]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (roleFilter) params.append('role', roleFilter);
      params.append('limit', '50');
      const { data } = await api.get(`/users?${params}`);
      setUsers(data.users || []);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  const activeRange = useCustom
    ? { min: Number(customMin) || 0, max: Number(customMax) || Infinity }
    : AMOUNT_RANGES[amountRange];

  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    const matchSearch = !q ||
      u.name?.toLowerCase().includes(q) ||
      u.bio?.toLowerCase().includes(q) ||
      u.industry?.toLowerCase().includes(q) ||
      u.startupName?.toLowerCase().includes(q) ||
      u.location?.toLowerCase().includes(q) ||
      u.investmentSectors?.some(s => s.toLowerCase().includes(q));

    // Amount filter logic — applied based on who we're viewing
    let matchAmount = true;
    if (activeRange.max !== Infinity || activeRange.min > 0) {
      if (u.role === 'entrepreneur' && u.fundingNeeded > 0) {
        matchAmount = u.fundingNeeded >= activeRange.min && u.fundingNeeded <= activeRange.max;
      } else if (u.role === 'investor') {
        const mid = ((u.investmentRange?.min || 0) + (u.investmentRange?.max || 0)) / 2;
        matchAmount = mid >= activeRange.min && mid <= activeRange.max;
      }
    }

    const matchStage = !stageFilter || u.startupStage === stageFilter || u.role !== 'entrepreneur';

    return matchSearch && matchAmount && matchStage;
  });

  const avatarColors = ['bg-teal-500','bg-emerald-500','bg-blue-500','bg-purple-500','bg-rose-500','bg-orange-500','bg-indigo-500'];
  const getColor = (name) => avatarColors[(name?.charCodeAt(0) || 0) % avatarColors.length];

  const filterBtns = [
    { label: 'All', value: '' },
    { label: 'Investors', value: 'investor' },
    { label: 'Entrepreneurs', value: 'entrepreneur' },
  ];

  const hasActiveFilters = amountRange > 0 || stageFilter || useCustom;
  const clearFilters = () => { setAmountRange(0); setStageFilter(''); setUseCustom(false); setCustomMin(''); setCustomMax(''); };

  return (
    <div className="discover-root">
      {/* Header */}
      <div className="discover-header">
        <div>
          <h1 className="discover-title">Discover</h1>
          <p className="discover-sub">
            {user?.role === 'investor'
              ? 'Find promising entrepreneurs and startups looking for funding.'
              : 'Connect with investors who match your sector and stage.'}
          </p>
        </div>
        <button
          className={`discover-filter-toggle${showFilters ? ' active' : ''}`}
          onClick={() => setShowFilters(f => !f)}
        >
          <SlidersHorizontal size={15}/>
          Filters
          {hasActiveFilters && <span className="filter-dot"/>}
        </button>
      </div>

      {/* Search + role pills */}
      <div className="discover-search-row">
        <div className="discover-search-wrap">
          <Search size={15} className="discover-search-icon"/>
          <input
            type="text"
            className="discover-search"
            placeholder="Search by name, industry, startup, location…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && <button className="discover-search-clear" onClick={() => setSearch('')}><X size={13}/></button>}
        </div>
        <div className="discover-role-btns">
          {filterBtns.map(({ label, value }) => (
            <button
              key={value}
              onClick={() => setRoleFilter(value)}
              className={`discover-role-btn${roleFilter === value ? ' active' : ''}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Advanced filter panel */}
      {showFilters && (
        <div className="discover-filter-panel">
          <div className="filter-panel-inner">
            {/* Amount range */}
            <div className="filter-section">
              <p className="filter-section-title">
                <DollarSign size={13}/>
                {roleFilter === 'investor' ? 'Investment Range' : 'Funding Amount'}
              </p>
              <div className="filter-amount-grid">
                {AMOUNT_RANGES.map((r, i) => (
                  <button
                    key={i}
                    className={`filter-amount-btn${!useCustom && amountRange === i ? ' active' : ''}`}
                    onClick={() => { setAmountRange(i); setUseCustom(false); }}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              {/* Custom range */}
              <div className="filter-custom-row">
                <span className="filter-custom-label">Custom range:</span>
                <div className="filter-custom-inputs">
                  <input
                    type="number"
                    className="filter-custom-input"
                    placeholder="Min ($)"
                    value={customMin}
                    onChange={e => { setCustomMin(e.target.value); setUseCustom(true); }}
                  />
                  <span className="text-gray-400 text-xs">to</span>
                  <input
                    type="number"
                    className="filter-custom-input"
                    placeholder="Max ($)"
                    value={customMax}
                    onChange={e => { setCustomMax(e.target.value); setUseCustom(true); }}
                  />
                </div>
              </div>
            </div>

            {/* Stage filter (entrepreneur-relevant) */}
            <div className="filter-section">
              <p className="filter-section-title"><Tag size={13}/> Startup Stage</p>
              <div className="filter-stage-row">
                {STAGES.map(s => (
                  <button
                    key={s}
                    className={`filter-stage-btn${stageFilter === s ? ' active' : ''}`}
                    onClick={() => setStageFilter(s)}
                  >
                    {STAGE_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>

            {hasActiveFilters && (
              <button className="filter-clear-btn" onClick={clearFilters}>
                <X size={13}/> Clear all filters
              </button>
            )}
          </div>
        </div>
      )}

      {/* Stats bar */}
      <div className="discover-stats">
        <span className="discover-stats-count">
          <Users size={13} className="text-teal-500"/>
          <strong>{filtered.length}</strong> members shown
        </span>
        {search && <span>· filtered by "<span className="text-teal-600 font-medium">{search}</span>"</span>}
        {hasActiveFilters && (
          <span className="discover-active-filters">
            {!useCustom && amountRange > 0 && <span className="filter-chip">{AMOUNT_RANGES[amountRange].label}</span>}
            {useCustom && <span className="filter-chip">${customMin||'0'} – ${customMax||'∞'}</span>}
            {stageFilter && <span className="filter-chip">{STAGE_LABELS[stageFilter]}</span>}
          </span>
        )}
      </div>

      {/* Cards grid */}
      {loading ? (
        <div className="discover-grid">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="card animate-pulse">
              <div className="flex gap-3 mb-4">
                <div className="w-12 h-12 bg-cream-200 rounded-xl"/>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-cream-200 rounded w-3/4"/>
                  <div className="h-3 bg-cream-200 rounded w-1/2"/>
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-3 bg-cream-200 rounded"/>
                <div className="h-3 bg-cream-200 rounded w-5/6"/>
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-16 border-2 border-dashed border-cream-200">
          <Users size={40} className="text-gray-300 mx-auto mb-3"/>
          <p className="text-gray-500 font-medium">No members found</p>
          <p className="text-gray-300 text-sm mt-1">Try a different search or filter</p>
          {hasActiveFilters && <button className="btn-secondary mt-3 text-sm" onClick={clearFilters}>Clear filters</button>}
        </div>
      ) : (
        <div className="discover-grid">
          {filtered.map(u => (
            <div key={u._id} className="discover-card">
              {/* Header */}
              <div className="flex items-start gap-3">
                <div className={`discover-avatar ${getColor(u.name)}`}>
                  {u.name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-navy-900 truncate text-sm">{u.name}</h3>
                  <span className={u.role === 'investor' ? 'badge-investor' : 'badge-entrepreneur'}>{u.role}</span>
                </div>
              </div>

              {/* Info */}
              <div className="discover-card-info">
                {u.bio && <p className="text-gray-500 text-xs leading-relaxed line-clamp-2">{u.bio}</p>}
                {u.location && (
                  <div className="discover-info-row">
                    <MapPin size={11} className="text-teal-400 shrink-0"/>
                    <span className="truncate">{u.location}</span>
                  </div>
                )}
                {u.role === 'entrepreneur' && u.startupName && (
                  <div className="discover-info-row">
                    <Briefcase size={11} className="text-teal-400 shrink-0"/>
                    <span className="font-semibold text-navy-800">{u.startupName}</span>
                    {u.industry && <span className="text-gray-300">· {u.industry}</span>}
                  </div>
                )}
                {u.role === 'entrepreneur' && u.startupStage && (
                  <div className="discover-info-row">
                    <Tag size={10} className="text-gold-400"/>
                    <span className="capitalize text-gold-600 font-medium">{u.startupStage} stage</span>
                  </div>
                )}
                {u.role === 'entrepreneur' && u.fundingNeeded > 0 && (
                  <div className="discover-amount-badge seeking">
                    <DollarSign size={12}/>
                    Seeking <strong>${u.fundingNeeded.toLocaleString()}</strong>
                  </div>
                )}
                {u.role === 'investor' && u.investmentRange?.max > 0 && (
                  <div className="discover-amount-badge investing">
                    <TrendingUp size={12}/>
                    <strong>${u.investmentRange.min?.toLocaleString()} – ${u.investmentRange.max?.toLocaleString()}</strong>
                  </div>
                )}
                {u.role === 'investor' && u.investmentSectors?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {u.investmentSectors.slice(0,3).map(s => (
                      <span key={s} className="bg-teal-50 text-teal-700 border border-teal-100 text-[10px] font-medium px-2 py-0.5 rounded-full">{s}</span>
                    ))}
                  </div>
                )}
              </div>

              {/* CTA */}
              <button
                onClick={() => navigate('/meetings', { state: { prefillUser: u } })}
                className="discover-cta"
              >
                <Calendar size={13}/> Schedule Meeting
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
