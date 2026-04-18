import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import {
  Image, Send, Heart, MessageCircle, Bookmark, MoreHorizontal,
  X, Plus, TrendingUp, DollarSign, Briefcase, Loader2,
  Trash2, Reply, ChevronDown, ChevronUp, Flag
} from 'lucide-react';

const BACKEND = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

const avatarColors = [
  'bg-teal-500','bg-emerald-500','bg-blue-500',
  'bg-purple-500','bg-rose-500','bg-orange-500','bg-indigo-500'
];
const getAvatarColor = (name) =>
  avatarColors[(name?.charCodeAt(0) || 0) % avatarColors.length];

// Resolve image URL — handles relative /uploads/... paths from backend
function resolveImg(url) {
  if (!url) return null;
  if (url.startsWith('blob:') || url.startsWith('data:') || url.startsWith('http')) return url;
  return `${BACKEND}${url}`;
}

export default function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCompose, setShowCompose] = useState(false);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => { fetchPosts(true); }, [filter]);

  const fetchPosts = async (reset = false) => {
    setLoading(true);
    try {
      const p = reset ? 1 : page;
      const params = new URLSearchParams({ page: p, limit: 10 });
      if (filter !== 'all') params.append('type', filter);
      const { data } = await api.get(`/feed?${params}`);
      const incoming = data.posts || [];
      setPosts(prev => reset ? incoming : [...prev, ...incoming]);
      setHasMore(incoming.length === 10);
      if (!reset) setPage(p + 1); else setPage(2);
    } catch {
      setPosts(MOCK_POSTS);
      setHasMore(false);
    } finally { setLoading(false); }
  };

  const handleNewPost = (post) => { setPosts(prev => [post, ...prev]); setShowCompose(false); };

  const handleLike = async (postId) => {
    setPosts(prev => prev.map(p => {
      if (p._id !== postId) return p;
      const liked = p.likes?.includes(user._id);
      return { ...p, likes: liked ? p.likes.filter(id => id !== user._id) : [...(p.likes || []), user._id] };
    }));
    try { await api.post(`/feed/${postId}/like`); } catch {}
  };

  const handleDelete = async (postId) => {
    if (!confirm('Delete this post?')) return;
    try {
      await api.delete(`/feed/${postId}`);
      setPosts(prev => prev.filter(p => p._id !== postId));
      toast.success('Post deleted');
    } catch { toast.error('Delete failed'); }
  };

  const handleAddComment = (postId, comment) => {
    setPosts(prev => prev.map(p =>
      p._id === postId ? { ...p, comments: [...(p.comments || []), comment] } : p
    ));
  };

  const handleDeleteComment = (postId, commentId) => {
    setPosts(prev => prev.map(p =>
      p._id === postId
        ? { ...p, comments: (p.comments || []).filter(c => c._id !== commentId) }
        : p
    ));
  };

  const filters = [
    { id: 'all',       label: 'All Posts' },
    { id: 'seeking',   label: '💰 Seeking Funding' },
    { id: 'update',    label: '📢 Updates' },
    { id: 'milestone', label: '🏆 Milestones' },
  ];

  return (
    <div className="feed-root">
      {/* Header */}
      <div className="feed-header">
        <div>
          <h1 className="feed-title">Feed</h1>
          <p className="feed-subtitle">
            {user?.role === 'investor'
              ? 'Discover startups actively seeking investment.'
              : 'Share your journey and attract investors.'}
          </p>
        </div>
        {user?.role === 'entrepreneur' && (
          <button className="btn-primary feed-compose-btn" onClick={() => setShowCompose(true)}>
            <Plus size={16} /> New Post
          </button>
        )}
      </div>

      <div className="feed-layout">
        <div className="feed-main">
          {/* Filters */}
          <div className="feed-filters">
            {filters.map(f => (
              <button key={f.id} onClick={() => setFilter(f.id)}
                className={`feed-filter-btn ${filter === f.id ? 'active' : ''}`}>
                {f.label}
              </button>
            ))}
          </div>

          {/* Quick compose bar */}
          {user?.role === 'entrepreneur' && !showCompose && (
            <button className="feed-quick-compose" onClick={() => setShowCompose(true)}>
              <div className={`feed-avatar-sm ${getAvatarColor(user.name)}`}>
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <span className="feed-quick-placeholder">Share an update about your startup…</span>
              <Image size={16} className="text-teal-500" />
            </button>
          )}

          {/* Compose */}
          {showCompose && (
            <ComposePost user={user} onPost={handleNewPost} onClose={() => setShowCompose(false)} />
          )}

          {/* Posts */}
          {loading && posts.length === 0 ? (
            <div className="feed-skeleton-list">
              {[1,2,3].map(i => <SkeletonPost key={i} />)}
            </div>
          ) : posts.length === 0 ? (
            <div className="feed-empty">
              <TrendingUp size={40} className="text-gray-300 mx-auto mb-3" />
              <p className="font-semibold text-gray-500">No posts yet</p>
              <p className="text-gray-300 text-sm mt-1">
                {user?.role === 'entrepreneur' ? 'Be the first — share your startup story!' : 'Check back soon.'}
              </p>
            </div>
          ) : (
            <div className="feed-posts">
              {posts.map(post => (
                <PostCard
                  key={post._id}
                  post={post}
                  currentUser={user}
                  onLike={handleLike}
                  onDelete={handleDelete}
                  onAddComment={handleAddComment}
                  onDeleteComment={handleDeleteComment}
                />
              ))}
              {hasMore && (
                <button className="feed-load-more" onClick={() => fetchPosts(false)} disabled={loading}>
                  {loading ? <Loader2 size={16} className="animate-spin" /> : 'Load more'}
                </button>
              )}
            </div>
          )}
        </div>

        <aside className="feed-sidebar">
          <TrendingSidebar role={user?.role} />
        </aside>
      </div>
    </div>
  );
}

// ── ComposePost ──────────────────────────────────────────────────────────────
function ComposePost({ user, onPost, onClose }) {
  const [caption, setCaption] = useState('');
  const [postType, setPostType] = useState('update');
  const [amountNeeded, setAmountNeeded] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [imgError, setImgError] = useState('');
  const fileRef = useRef();

  const types = [
    { id: 'update', label: '📢 Update' },
    { id: 'seeking', label: '💰 Seeking Funding' },
    { id: 'milestone', label: '🏆 Milestone' },
  ];

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setImgError('Image must be under 5MB'); return; }
    setImgError('');
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setImageFile(null);
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (!caption.trim()) return toast.error('Write something first!');
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('caption', caption);
      fd.append('type', postType);
      if (amountNeeded) fd.append('amountNeeded', amountNeeded);
      if (imageFile) fd.append('image', imageFile);

      const { data } = await api.post('/feed', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      onPost(data.post);
      toast.success('Post published!');
    } catch {
      // Optimistic fallback for dev (no backend yet)
      onPost({
        _id: `mock_${Date.now()}`,
        caption,
        type: postType,
        amountNeeded: amountNeeded ? Number(amountNeeded) : null,
        imageUrl: imagePreview,   // blob URL — visible immediately
        author: { _id: user._id, name: user.name, role: user.role, startupName: user.startupName },
        likes: [],
        comments: [],
        createdAt: new Date().toISOString(),
      });
      toast.success('Post published!');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="compose-card">
      <div className="compose-header">
        <div className="flex items-center gap-3">
          <div className={`feed-avatar-sm ${getAvatarColor(user.name)}`}>
            {user.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-navy-900 text-sm">{user.name}</p>
            {user.startupName && <p className="text-xs text-gray-400">{user.startupName}</p>}
          </div>
        </div>
        <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:bg-cream-100"><X size={16}/></button>
      </div>

      <div className="compose-types">
        {types.map(t => (
          <button key={t.id} onClick={() => setPostType(t.id)}
            className={`compose-type-btn ${postType === t.id ? 'active' : ''}`}>
            {t.label}
          </button>
        ))}
      </div>

      <textarea
        className="compose-textarea"
        placeholder={
          postType === 'seeking' ? "Describe your idea, stage, and what funding you need…"
          : postType === 'milestone' ? "Share a big win — first customers, launch, revenue…"
          : "What's happening with your startup?"
        }
        value={caption}
        onChange={e => setCaption(e.target.value)}
        rows={4}
        maxLength={1000}
      />
      <div className="compose-charcount">{caption.length}/1000</div>

      {postType === 'seeking' && (
        <div className="compose-amount">
          <DollarSign size={14} className="text-emerald-500 shrink-0"/>
          <input
            type="number"
            className="compose-amount-input"
            placeholder="Amount seeking (USD)…"
            value={amountNeeded}
            onChange={e => setAmountNeeded(e.target.value)}
          />
        </div>
      )}

      {/* Image preview */}
      {imagePreview && (
        <div className="compose-image-preview">
          <img
            src={imagePreview}
            alt="preview"
            onError={() => setImgError('Image failed to load')}
          />
          <button className="compose-image-remove" onClick={removeImage}>
            <X size={14}/>
          </button>
        </div>
      )}
      {imgError && <p className="text-xs text-red-500 px-4 pb-2">{imgError}</p>}

      <div className="compose-footer">
        <button className="compose-image-btn" onClick={() => fileRef.current?.click()}>
          <Image size={16}/> {imageFile ? 'Change Image' : 'Add Image'}
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleImage}/>
        <button className="btn-primary compose-submit" onClick={handleSubmit}
          disabled={submitting || !caption.trim()}>
          {submitting ? <Loader2 size={14} className="animate-spin"/> : <><Send size={14}/> Publish</>}
        </button>
      </div>
    </div>
  );
}

// ── PostCard ─────────────────────────────────────────────────────────────────
function PostCard({ post, currentUser, onLike, onDelete, onAddComment, onDeleteComment }) {
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment]           = useState('');
  const [posting, setPosting]           = useState(false);
  const [showMenu, setShowMenu]         = useState(false);
  const [replyTo, setReplyTo]           = useState(null);    // { _id, name }
  const [openCommentMenu, setOpenCommentMenu] = useState(null);
  const menuRef = useRef();

  const liked     = post.likes?.includes(currentUser._id);
  const isOwner   = post.author?._id === currentUser._id;
  const comments  = post.comments || [];

  const typeBadge = {
    seeking:   { label: 'Seeking Funding', cls: 'post-badge-seeking'   },
    milestone: { label: 'Milestone',       cls: 'post-badge-milestone' },
    update:    { label: 'Update',          cls: 'post-badge-update'    },
  }[post.type] || { label: 'Post', cls: 'post-badge-update' };

  const imgSrc = resolveImg(post.imageUrl);

  const handleComment = async () => {
    const text = replyTo
      ? `@${replyTo.name} ${comment}`.trim()
      : comment.trim();
    if (!text) return;
    setPosting(true);
    const optimistic = {
      _id: `c_${Date.now()}`,
      text,
      author: { _id: currentUser._id, name: currentUser.name },
      createdAt: new Date().toISOString(),
    };
    onAddComment(post._id, optimistic);
    setComment('');
    setReplyTo(null);
    try { await api.post(`/feed/${post._id}/comment`, { text }); } catch {}
    setPosting(false);
  };

  const handleDeleteComment = async (commentId) => {
    onDeleteComment(post._id, commentId);
    try { await api.delete(`/feed/${post._id}/comment/${commentId}`); } catch {}
    setOpenCommentMenu(null);
  };

  // Close menus on outside click
  useEffect(() => {
    const close = (e) => {
      if (!e.target.closest('.post-menu-anchor')) { setShowMenu(false); setOpenCommentMenu(null); }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <div className="post-card">
      {/* Author row */}
      <div className="post-author-row">
        <div className={`feed-avatar ${getAvatarColor(post.author?.name)}`}>
          {post.author?.name?.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-bold text-navy-900 text-sm">{post.author?.name}</p>
            <span className={typeBadge.cls}>{typeBadge.label}</span>
          </div>
          <p className="text-xs text-gray-400">
            {post.author?.startupName && (
              <><Briefcase size={10} className="inline mr-1"/>{post.author.startupName} · </>
            )}
            {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
          </p>
        </div>
        {isOwner && (
          <div className="relative post-menu-anchor">
            <button className="p-1.5 rounded-lg text-gray-400 hover:bg-cream-100"
              onClick={() => setShowMenu(m => !m)}>
              <MoreHorizontal size={16}/>
            </button>
            {showMenu && (
              <div className="post-menu">
                <button className="post-menu-item text-red-500"
                  onClick={() => { setShowMenu(false); onDelete(post._id); }}>
                  <Trash2 size={13}/> Delete post
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Caption */}
      <p className="post-caption">{post.caption}</p>

      {/* Amount badge */}
      {post.amountNeeded > 0 && (
        <div className="post-amount">
          <DollarSign size={14} className="text-emerald-500"/>
          <span>Seeking <strong>${Number(post.amountNeeded).toLocaleString()}</strong></span>
        </div>
      )}

      {/* ── Image — properly resolved ── */}
      {imgSrc && (
        <div className="post-image-wrap">
          <img
            src={imgSrc}
            alt="post"
            className="post-image"
            onError={e => { e.target.closest('.post-image-wrap').style.display = 'none'; }}
          />
        </div>
      )}

      {/* Actions */}
      <div className="post-actions">
        <button className={`post-action-btn ${liked ? 'liked' : ''}`} onClick={() => onLike(post._id)}>
          <Heart size={15} fill={liked ? 'currentColor' : 'none'}/>
          <span>{post.likes?.length || 0}</span>
        </button>
        <button className="post-action-btn" onClick={() => setShowComments(s => !s)}>
          <MessageCircle size={15}/>
          <span>{comments.length}</span>
          {showComments ? <ChevronUp size={11}/> : <ChevronDown size={11}/>}
        </button>
        {currentUser.role === 'investor' && post.type === 'seeking' && (
          <button className="post-action-btn post-action-invest">
            <TrendingUp size={13}/> Express Interest
          </button>
        )}
      </div>

      {/* ── Comments section ── */}
      {showComments && (
        <div className="post-comments">
          {comments.length === 0 && (
            <p className="text-xs text-gray-300 text-center py-2">No comments yet — be the first!</p>
          )}

          {comments.map(c => {
            const isMyComment = c.author?._id === currentUser._id;
            return (
              <div key={c._id} className="comment-row">
                <div className={`comment-avatar ${getAvatarColor(c.author?.name)}`}>
                  {c.author?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="comment-content">
                  <div className="comment-bubble">
                    <p className="font-semibold text-navy-900 text-xs">{c.author?.name}</p>
                    <p className="text-gray-600 text-xs mt-0.5 leading-relaxed">{c.text}</p>
                  </div>
                  {/* Comment action row */}
                  <div className="comment-actions">
                    <span className="comment-time">
                      {formatDistanceToNow(new Date(c.createdAt || Date.now()), { addSuffix: true })}
                    </span>
                    <button className="comment-action-btn"
                      onClick={() => { setReplyTo({ _id: c._id, name: c.author?.name }); setShowComments(true); }}>
                      <Reply size={11}/> Reply
                    </button>
                    {isMyComment && (
                      <div className="relative post-menu-anchor">
                        <button className="comment-action-btn"
                          onClick={() => setOpenCommentMenu(m => m === c._id ? null : c._id)}>
                          <MoreHorizontal size={11}/> More
                        </button>
                        {openCommentMenu === c._id && (
                          <div className="comment-menu">
                            <button className="post-menu-item text-red-500"
                              onClick={() => handleDeleteComment(c._id)}>
                              <Trash2 size={12}/> Delete
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Comment input */}
          {replyTo && (
            <div className="reply-indicator">
              <Reply size={11}/> Replying to <strong>{replyTo.name}</strong>
              <button onClick={() => setReplyTo(null)}><X size={10}/></button>
            </div>
          )}
          <div className="comment-input-row">
            <div className={`comment-avatar ${getAvatarColor(currentUser.name)}`}>
              {currentUser.name?.charAt(0).toUpperCase()}
            </div>
            <input
              className="comment-input"
              placeholder={replyTo ? `Reply to ${replyTo.name}…` : 'Write a comment…'}
              value={comment}
              onChange={e => setComment(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleComment()}
              autoFocus={!!replyTo}
            />
            <button className="comment-send" onClick={handleComment}
              disabled={posting || !comment.trim()}>
              {posting ? <Loader2 size={12} className="animate-spin"/> : <Send size={13}/>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Sidebar ──────────────────────────────────────────────────────────────────
function TrendingSidebar({ role }) {
  const sectors = ['FinTech','HealthTech','EdTech','SaaS','CleanTech','AgriTech','E-Commerce'];
  const tips = role === 'investor'
    ? ['Filter "Seeking Funding" to find active deals.','Comment to show interest before DMing.','Bookmark startups for later review.']
    : ['Post weekly updates to stay top-of-mind.','Add funding amount to attract right investors.','Use milestone posts to build credibility.'];

  return (
    <>
      <div className="sidebar-card">
        <p className="sidebar-heading">🔥 Trending Sectors</p>
        <div className="sidebar-tags">
          {sectors.map(s => <span key={s} className="sidebar-tag">{s}</span>)}
        </div>
      </div>
      <div className="sidebar-card">
        <p className="sidebar-heading">💡 Tips for {role === 'investor' ? 'Investors' : 'Entrepreneurs'}</p>
        <ul className="sidebar-tips">{tips.map((t, i) => <li key={i}>{t}</li>)}</ul>
      </div>
    </>
  );
}

function SkeletonPost() {
  return (
    <div className="post-card animate-pulse">
      <div className="flex gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-cream-200 shrink-0"/>
        <div className="flex-1 space-y-2">
          <div className="h-3 bg-cream-200 rounded w-1/3"/>
          <div className="h-2 bg-cream-200 rounded w-1/4"/>
        </div>
      </div>
      <div className="space-y-2 mb-3">
        <div className="h-3 bg-cream-200 rounded"/>
        <div className="h-3 bg-cream-200 rounded w-5/6"/>
        <div className="h-3 bg-cream-200 rounded w-4/6"/>
      </div>
      <div className="h-40 bg-cream-200 rounded-xl"/>
    </div>
  );
}

const MOCK_POSTS = [
  {
    _id: 'mock1',
    caption: "Just closed our first 10 customers for our AgriTech SaaS! We help small farmers optimize yield using satellite data and ML. Now raising our Seed round — looking for $500K to scale the platform.",
    type: 'seeking',
    amountNeeded: 500000,
    imageUrl: null,
    author: { _id: 'a1', name: 'Ayesha Malik', role: 'entrepreneur', startupName: 'FarmIQ' },
    likes: [],
    comments: [
      { _id: 'c1', text: 'Impressive traction! Would love to know more about your unit economics.', author: { _id: 'inv1', name: 'Bilal Chaudhry' }, createdAt: new Date().toISOString() }
    ],
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    _id: 'mock2',
    caption: "🚀 Milestone unlocked! EdNext just hit 1,000 registered students on our beta platform in 3 weeks — completely organic, zero marketing spend. The product speaks for itself.",
    type: 'milestone',
    amountNeeded: null,
    imageUrl: null,
    author: { _id: 'a2', name: 'Usman Tariq', role: 'entrepreneur', startupName: 'EdNext' },
    likes: [],
    comments: [],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];
