import { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FileText, Upload, Trash2, PenTool, Download, Eye, X, Plus, FileCheck, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';

const BACKEND = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

// Suggested document names for easy adding
const suggestedDocs = [
  { name: 'Company Pitch Deck Q2 2025', cat: 'pitch_deck' },
  { name: 'Non-Disclosure Agreement (NDA)', cat: 'nda' },
  { name: 'Term Sheet — Series A', cat: 'term_sheet' },
  { name: 'Financial Projections 2025-2027', cat: 'financial' },
  { name: 'Investment Contract Draft', cat: 'contract' },
  { name: 'Product Roadmap & Vision', cat: 'pitch_deck' },
  { name: 'Shareholder Agreement', cat: 'contract' },
  { name: 'Due Diligence Report', cat: 'other' },
  { name: 'Cap Table Overview', cat: 'financial' },
  { name: 'Market Research Analysis', cat: 'other' },
];

export default function Documents() {
  const { user } = useAuth();
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [showSign, setShowSign] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', category: 'pitch_deck' });
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const canvasRef = useRef(null);
  const drawing = useRef(false);

  useEffect(() => { fetchDocs(); }, []);

  const fetchDocs = async () => {
    try {
      const { data } = await api.get('/documents');
      setDocs(data.documents || []);
    } catch (_) { toast.error('Failed to load documents'); }
    finally { setLoading(false); }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return toast.error('Please select a file');
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', form.title);
    fd.append('description', form.description);
    fd.append('category', form.category);
    try {
      const { data } = await api.post('/documents', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setDocs([data.document, ...docs]);
      setShowUpload(false);
      setForm({ title: '', description: '', category: 'pitch_deck' });
      setFile(null);
      toast.success('Document uploaded successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally { setUploading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this document?')) return;
    try {
      await api.delete(`/documents/${id}`);
      setDocs(docs.filter(d => d._id !== id));
      toast.success('Document deleted');
    } catch (_) { toast.error('Delete failed'); }
  };

  const startDraw = (e) => {
    drawing.current = true;
    const ctx = canvasRef.current.getContext('2d');
    ctx.beginPath();
    const r = canvasRef.current.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
    const y = (e.touches ? e.touches[0].clientY : e.clientY) - r.top;
    ctx.moveTo(x, y);
  };
  const draw = (e) => {
    if (!drawing.current) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const r = canvasRef.current.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
    const y = (e.touches ? e.touches[0].clientY : e.clientY) - r.top;
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#0D9488'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.lineTo(x, y); ctx.stroke();
  };
  const stopDraw = () => { drawing.current = false; };
  const clearCanvas = () => { const ctx = canvasRef.current.getContext('2d'); ctx.clearRect(0, 0, 500, 160); };

  const submitSignature = async () => {
    const signatureImage = canvasRef.current.toDataURL('image/png');
    try {
      const { data } = await api.post(`/documents/${showSign}/sign`, { signatureImage });
      setDocs(docs.map(d => d._id === showSign ? data.document : d));
      setShowSign(null);
      toast.success('Document signed successfully');
    } catch (err) { toast.error(err.response?.data?.message || 'Signing failed'); }
  };

  const getFileUrl = (doc) => {
    if (!doc.fileUrl) return '#';
    if (doc.fileUrl.startsWith('http')) return doc.fileUrl;
    // Fix: use backend port 5000 not frontend 5173
    return `${BACKEND}/${doc.fileUrl.replace(/^\//, '')}`;
  };

  const categoryConfig = {
    pitch_deck: { label: 'Pitch Deck', color: 'bg-blue-50 text-blue-700 border-blue-200' },
    term_sheet: { label: 'Term Sheet', color: 'bg-purple-50 text-purple-700 border-purple-200' },
    nda: { label: 'NDA', color: 'bg-red-50 text-red-700 border-red-200' },
    contract: { label: 'Contract', color: 'bg-amber-50 text-amber-700 border-amber-200' },
    financial: { label: 'Financial', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    other: { label: 'Other', color: 'bg-gray-100 text-gray-600 border-gray-200' },
  };
  const statusConfig = {
    draft: { label: 'Draft', color: 'bg-gray-100 text-gray-600' },
    shared: { label: 'Shared', color: 'bg-blue-50 text-blue-700' },
    signed: { label: 'Signed', color: 'bg-teal-50 text-teal-700' },
    archived: { label: 'Archived', color: 'bg-gray-50 text-gray-400' },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Documents</h1>
          <p className="text-gray-400 text-sm mt-1">Upload, share, and e-sign documents securely</p>
        </div>
        <button onClick={() => setShowUpload(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Upload Document
        </button>
      </div>

      {/* Suggested quick-add */}
      {docs.length === 0 && !loading && (
        <div className="card border-2 border-dashed border-teal-200 bg-teal-50/30">
          <p className="text-sm font-semibold text-teal-700 mb-3">Quick start — suggested documents to upload:</p>
          <div className="flex flex-wrap gap-2">
            {suggestedDocs.map(d => (
              <button key={d.name} onClick={() => { setForm({ title: d.name, description: '', category: d.cat }); setShowUpload(true); }}
                className="bg-white border border-teal-200 text-teal-700 text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-teal-600 hover:text-white hover:border-teal-600 transition-all">
                + {d.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Upload modal */}
      {showUpload && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowUpload(false)}>
          <div className="bg-white rounded-2xl shadow-2xl border border-cream-200 w-full max-w-md flex flex-col" style={{maxHeight:'90vh'}} onClick={e => e.stopPropagation()}>
            {/* Fixed header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-cream-100 shrink-0">
              <h2 className="text-lg font-bold text-navy-900">Upload Document</h2>
              <button onClick={() => setShowUpload(false)} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-cream-100 transition-colors"><X size={18} /></button>
            </div>

            {/* Scrollable body */}
            <div className="overflow-y-auto flex-1 px-6 py-4">
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">Quick fill</p>
                <div className="flex flex-wrap gap-1.5">
                  {suggestedDocs.slice(0,5).map(d => (
                    <button key={d.name} type="button" onClick={() => setForm({ ...form, title: d.name, category: d.cat })}
                      className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all ${form.title===d.name?'bg-teal-600 text-white border-teal-600':'bg-cream-100 hover:bg-teal-50 hover:text-teal-700 text-gray-500 border-cream-200 hover:border-teal-200'}`}>
                      {d.name}
                    </button>
                  ))}
                </div>
              </div>

              <form id="upload-form" onSubmit={handleUpload} className="space-y-4">
                <div>
                  <label className="label">Document title</label>
                  <input className="input-field" placeholder="e.g. Company Pitch Deck Q2 2025" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
                </div>
                <div>
                  <label className="label">Category</label>
                  <select className="input-field" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                    {Object.entries(categoryConfig).map(([v, {label}]) => <option key={v} value={v}>{label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Description <span className="text-gray-300 font-normal">(optional)</span></label>
                  <textarea className="input-field resize-none" rows={2} placeholder="Brief description..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
                </div>
                <div>
                  <label className="label">File</label>
                  <div className="border-2 border-dashed border-cream-200 hover:border-teal-400 rounded-xl p-5 text-center cursor-pointer transition-colors" onClick={() => document.getElementById('file-input').click()}>
                    {file ? (
                      <div>
                        <FileCheck size={22} className="text-teal-500 mx-auto mb-1" />
                        <p className="text-sm font-semibold text-teal-700">{file.name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{(file.size/1024/1024).toFixed(2)} MB</p>
                      </div>
                    ) : (
                      <>
                        <Upload size={22} className="text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-500 font-medium">Click to select file</p>
                        <p className="text-xs text-gray-300 mt-1">PDF, DOC, DOCX, PNG, JPG — max 10MB</p>
                      </>
                    )}
                    <input id="file-input" type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" className="hidden" onChange={e => setFile(e.target.files[0])} />
                  </div>
                </div>
              </form>
            </div>

            {/* Always-visible footer with buttons */}
            <div className="px-6 py-4 border-t border-cream-100 flex gap-3 shrink-0 bg-white rounded-b-2xl">
              <button type="button" onClick={() => setShowUpload(false)} className="btn-secondary flex-1">Cancel</button>
              <button type="submit" form="upload-form" disabled={uploading} className="btn-primary flex-1">
                {uploading ? (
                  <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>Uploading...</span>
                ) : (
                  <span className="flex items-center justify-center gap-2"><Upload size={15}/>Upload Document</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sign modal */}
      {showSign && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowSign(null)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl border border-cream-200" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-navy-900">Sign Document</h2>
                <p className="text-xs text-gray-400 mt-0.5">Draw your signature in the box below</p>
              </div>
              <button onClick={() => setShowSign(null)} className="p-1.5 rounded-lg text-gray-400 hover:bg-cream-100 transition-colors"><X size={18} /></button>
            </div>
            <div className="bg-cream-50 rounded-xl border-2 border-cream-200 overflow-hidden mb-4">
              <canvas
                ref={canvasRef} width={500} height={160}
                className="w-full cursor-crosshair touch-none"
                onMouseDown={startDraw} onMouseMove={draw} onMouseUp={stopDraw} onMouseLeave={stopDraw}
                onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={stopDraw}
              />
            </div>
            <p className="text-xs text-gray-400 text-center mb-4">Draw above · This will be saved as your e-signature</p>
            <div className="flex gap-3">
              <button onClick={clearCanvas} className="btn-secondary flex-1">Clear</button>
              <button onClick={() => setShowSign(null)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={submitSignature} className="btn-primary flex-1 flex items-center justify-center gap-2"><PenTool size={14} />Sign</button>
            </div>
          </div>
        </div>
      )}

      {/* Document list */}
      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="card animate-pulse h-20" />)}</div>
      ) : docs.length === 0 ? (
        <div className="card text-center py-16 border-2 border-dashed border-cream-200">
          <FileText size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No documents yet</p>
          <button onClick={() => setShowUpload(true)} className="btn-primary mt-4 inline-flex items-center gap-2 text-sm">
            <Upload size={14} /> Upload your first document
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {docs.map(doc => {
            const alreadySigned = doc.signatures?.some(s => (s.signedBy?._id || s.signedBy) === user._id);
            const isOwner = (doc.uploadedBy?._id || doc.uploadedBy) === user._id;
            const cat = categoryConfig[doc.category] || categoryConfig.other;
            const st = statusConfig[doc.status] || statusConfig.draft;
            const fileUrl = getFileUrl(doc);

            return (
              <div key={doc._id} className="card hover:shadow-md hover:border-teal-100 transition-all flex items-center gap-4">
                {/* Icon */}
                <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center shrink-0">
                  <FileText size={22} className="text-teal-600" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-bold text-navy-900 truncate">{doc.title}</h3>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${cat.color}`}>{cat.label}</span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${st.color}`}>{st.label}</span>
                    {alreadySigned && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 flex items-center gap-1">
                        <FileCheck size={10} /> Signed
                      </span>
                    )}
                  </div>
                  {doc.description && <p className="text-xs text-gray-400 truncate">{doc.description}</p>}
                  <div className="flex items-center gap-3 mt-1 text-[11px] text-gray-400">
                    <span className="flex items-center gap-1"><Clock size={10} />{format(new Date(doc.createdAt), 'MMM d, yyyy')}</span>
                    <span>By {doc.uploadedBy?.name || 'Unknown'}</span>
                    {doc.signatures?.length > 0 && <span className="text-teal-600 font-medium">{doc.signatures.length} signature(s)</span>}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <a href={fileUrl} target="_blank" rel="noreferrer"
                    className="p-2.5 rounded-xl bg-cream-100 text-gray-500 hover:bg-blue-50 hover:text-blue-600 transition-colors" title="View">
                    <Eye size={16} />
                  </a>
                  <a href={fileUrl} download
                    className="p-2.5 rounded-xl bg-cream-100 text-gray-500 hover:bg-teal-50 hover:text-teal-600 transition-colors" title="Download">
                    <Download size={16} />
                  </a>
                  {!alreadySigned && (
                    <button onClick={() => setShowSign(doc._id)}
                      className="p-2.5 rounded-xl bg-purple-50 text-purple-600 hover:bg-purple-600 hover:text-white transition-colors" title="Sign">
                      <PenTool size={16} />
                    </button>
                  )}
                  {isOwner && (
                    <button onClick={() => handleDelete(doc._id)}
                      className="p-2.5 rounded-xl bg-cream-100 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors" title="Delete">
                      <Trash2 size={16} />
                    </button>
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
