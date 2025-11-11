import { useEffect, useMemo, useState } from 'react';
import ImagePicker from './components/ImagePicker.jsx';
import SettingsModal from './components/SettingsModal.jsx';

// Seed watches used for discovery and trending. Feel free to extend this
// list with additional references. Each entry defines essential watch
// details along with an estimated price range and a photo URL.
const SEED_WATCHES = [
  {
    id: 'rolex-116500ln',
    brand: 'Rolex',
    model: 'Daytona',
    reference: '116500LN',
    specs: 'Steel • 40mm • Cal. 4130',
    estLow: 28000,
    estHigh: 32000,
    photo:
      'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1360&q=80',
  },
  {
    id: 'patek-5711-1a',
    brand: 'Patek Philippe',
    model: 'Nautilus',
    reference: '5711/1A',
    specs: 'Steel • 40mm • 324 SC',
    estLow: 95000,
    estHigh: 110000,
    photo:
      'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1360&q=80',
  },
  {
    id: 'ap-15500st',
    brand: 'Audemars Piguet',
    model: 'Royal Oak',
    reference: '15500ST',
    specs: 'Steel • 41mm • Cal. 4302',
    estLow: 40000,
    estHigh: 52000,
    photo:
      'https://images.unsplash.com/photo-1490367532201-b9bc1dc483f6?auto=format&fit=crop&w=1360&q=80',
  },
  {
    id: 'omega-21030422003001',
    brand: 'Omega',
    model: 'Seamaster Diver 300M',
    reference: '210.30.42.20.03.001',
    specs: 'Steel • 42mm • Cal. 8800',
    estLow: 5000,
    estHigh: 5500,
    photo:
      'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=1360&q=80',
  },
];

// Helper for currency formatting. In a future version this could be
// enhanced to use the user's preferred currency.
const formatCurrency = (n, currency = 'USD') =>
  n.toLocaleString(undefined, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  });

// Generate a demo price series for the live price modal. Returns an array
// of { t, price } points. Real implementations should fetch data from
// external APIs.
const genSeries = (base) =>
  Array.from({ length: 60 }, (_, i) => {
    const noise = (Math.random() - 0.5) * base * 0.01;
    const wave = Math.sin(i / 6) * base * 0.02;
    const price = Math.max(1, base + noise + wave);
    return { t: i, price };
  });

// Simple modal component used across the app for auth, new post and
// live price display.
function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose}></div>
      <div className="relative w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-zinc-950 p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="text-lg font-semibold text-zinc-100">{title}</div>
          <button className="text-zinc-400" onClick={onClose}>
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// Price chart component to display the demo series. Shows current value
// and percentage change.
function PriceChart({ series, currency }) {
  const width = 560;
  const height = 140;
  const pad = 12;
  const prices = series.map((p) => p.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const x = (i) => pad + (i / (series.length - 1)) * (width - pad * 2);
  const y = (p) => pad + (1 - (p - min) / (max - min || 1)) * (height - pad * 2);
  const pts = series.map((p, i) => `${x(i)},${y(p.price)}`).join(' ');
  const last = series.at(-1)?.price || 0;
  const first = series[0]?.price || 0;
  const pct = ((last - first) / (first || 1)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <div className="text-zinc-200 text-xl font-semibold">
          {formatCurrency(last, currency)}
        </div>
        <div
          className={`text-sm ${pct >= 0 ? 'text-emerald-400' : 'text-red-400'}`}
        >
          {pct >= 0 ? '+' : ''}
          {pct.toFixed(2)}%
        </div>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-[140px]">
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-amber-400"
          points={pts}
        />
      </svg>
      <div className="text-xs text-zinc-500 mt-1">Demo data</div>
    </div>
  );
}

// Post card component. Displays a post with image, caption, watch details,
// likes, comments and actions (like, comment, delete).
function PostCard({ post, currentUser, onLike, onComment, onDelete }) {
  return (
    <div className="rounded-2xl overflow-hidden bg-zinc-950 border border-white/10 shadow">
      {post.image && (
        <div className="aspect-[16/10] overflow-hidden">
          <img
            src={post.image}
            alt="post"
            className="w-full h-full object-cover"
          />
        </div>
      )}
      <div className="p-4 space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-zinc-400 uppercase">
              {post.author || 'Anonymous'}
            </div>
            {post.watch && (
              <div className="text-sm text-zinc-200">
                {post.watch.brand} {post.watch.model}{' '}
                <span className="text-zinc-500">Ref. {post.watch.reference}</span>
              </div>
            )}
          </div>
          <div className="flex gap-2 items-center">
            <button
              onClick={() => onLike(post.id)}
              className="px-2 py-1 text-[11px] rounded-full border border-white/10 text-zinc-300 hover:text-amber-300"
            >
              {post.likes?.includes(currentUser?.id) ? 'Liked' : 'Like'} ({post.likes?.length || 0})
            </button>
            {currentUser && post.author === (currentUser.username || currentUser.email) && (
              <button
                onClick={() => onDelete(post.id)}
                className="px-2 py-1 text-[11px] rounded-full border border-red-400 text-red-300 hover:bg-red-800/20"
              >
                Delete
              </button>
            )}
          </div>
        </div>
        <div className="text-sm text-zinc-300 whitespace-pre-wrap">
          {post.caption}
        </div>
        {post.comments && post.comments.length > 0 && (
          <div className="space-y-1">
            {post.comments.slice(-3).map((c, idx) => (
              <div key={idx} className="text-xs text-zinc-400">
                <span className="font-semibold text-zinc-300">{c.author}:</span> {c.text}
              </div>
            ))}
            {post.comments.length > 3 && (
              <div className="text-xs text-amber-400">
                {post.comments.length - 3} more comments…
              </div>
            )}
          </div>
        )}
        {currentUser && (
          <input
            type="text"
            placeholder="Add a comment…"
            className="w-full bg-zinc-900 border border-white/10 rounded-lg px-2 py-1 text-sm text-zinc-200 placeholder-zinc-500"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.target.value.trim()) {
                onComment(post.id, e.target.value.trim());
                e.target.value = '';
              }
            }}
          />
        )}
      </div>
    </div>
  );
}

// Watch card component used on discovery/trending section. Shows watch
// details and allows adding to favorites or viewing live price.
function WatchCard({ watch, isFav, onFav, onLive }) {
  return (
    <div className="rounded-2xl overflow-hidden bg-zinc-950 border border-white/10 shadow">
      <div className="aspect-[16/10] overflow-hidden">
        <img
          src={watch.photo}
          alt={`${watch.brand} ${watch.model}`}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-zinc-400 uppercase">{watch.brand}</div>
            <div className="text-lg text-zinc-100 font-semibold">
              {watch.model}{' '}
              <span className="text-zinc-400">Ref. {watch.reference}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onLive(watch)}
              className="px-2 py-1 text-[11px] rounded-full border border-amber-400 text-amber-300 hover:bg-amber-400/10"
            >
              Live
            </button>
            <button
              onClick={() => onFav(watch.id)}
              className={`px-2 py-1 text-[11px] rounded-full border ${
                isFav ? 'border-emerald-400 text-emerald-300' : 'border-white/10 text-zinc-300 hover:text-amber-300'
              }`}
            >
              {isFav ? 'Saved' : 'Favorite'}
            </button>
          </div>
        </div>
        <div className="text-sm text-zinc-400 mt-1">{watch.specs}</div>
        <div className="text-sm text-zinc-200 mt-2">
          Est. Value:{' '}
          <span className="text-emerald-300 font-medium">
            {formatCurrency(watch.estLow)} – {formatCurrency(watch.estHigh)}
          </span>
        </div>
      </div>
    </div>
  );
}

// Main application
export default function App() {
  // User state: contains id (email), username, whatsapp, avatar, brands,
  // preferences and so on. Null indicates guest.
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('wg.user')) || null;
    } catch {
      return null;
    }
  });
  // Posts state. Each post has id, author, image, caption, watch, likes and comments.
  const [posts, setPosts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('wg.posts')) || [];
    } catch {
      return [];
    }
  });
  // Favorites: list of watch IDs
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('wg.favorites')) || [];
    } catch {
      return [];
    }
  });
  // Collections: array of { name, watchIds[] }
  const [collections, setCollections] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('wg.collections')) || [];
    } catch {
      return [];
    }
  });
  // Local state for the new collection input field. Moved above
  // renderFavorites to ensure it is defined before use.
  const [collectionNameInput, setCollectionNameInput] = useState('');
  // Which page to show: home, favorites, collection, profile
  const [page, setPage] = useState('home');
  // Search query
  const [query, setQuery] = useState('');
  // Modals
  const [authOpen, setAuthOpen] = useState(false);
  const [newPostOpen, setNewPostOpen] = useState(false);
  const [liveOpen, setLiveOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  // Live price modal data
  const [liveWatch, setLiveWatch] = useState(null);
  const [liveSeries, setLiveSeries] = useState([]);

  // Persist data to localStorage when relevant state changes
  useEffect(() => {
    localStorage.setItem('wg.posts', JSON.stringify(posts));
  }, [posts]);
  useEffect(() => {
    localStorage.setItem('wg.favorites', JSON.stringify(favorites));
  }, [favorites]);
  useEffect(() => {
    localStorage.setItem('wg.collections', JSON.stringify(collections));
  }, [collections]);
  useEffect(() => {
    if (user) localStorage.setItem('wg.user', JSON.stringify(user));
    else localStorage.removeItem('wg.user');
  }, [user]);

  // Demo: inject a sample post on mount if there are no posts
  useEffect(() => {
    if (posts.length === 0) {
      const w = SEED_WATCHES[0];
      const sample = {
        id: `sample-${Date.now()}`,
        author: 'WatchG',
        image:
          'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1360&q=80',
        caption: 'Welcome to Watchgram! This is a demo post.',
        watch: w,
        likes: [],
        comments: [],
      };
      setPosts([sample]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Authentication handlers (local only for demo). In a real app you'd
  // integrate Supabase or another auth provider.
  const handleSignUp = (email, password, username, whatsapp) => {
    if (!email || !password) {
      alert('Email and password required');
      return;
    }
    // In demo, store user in localStorage keyed by email. No hashing.
    const newUser = {
      id: email,
      email,
      password,
      username: username || email.split('@')[0],
      whatsapp: whatsapp || '',
      avatar: '',
      brands: [],
      preferences: {
        currency: 'USD',
        theme: 'dark',
        notifications: {
          likes: true,
          comments: true,
          follows: true,
          priceAlerts: true,
        },
        privacy: {
          privateProfile: false,
          allowDMs: true,
        },
      },
    };
    localStorage.setItem(`wg.user.${email}`, JSON.stringify(newUser));
    setUser(newUser);
    setAuthOpen(false);
  };
  const handleSignIn = (email, password) => {
    const record = localStorage.getItem(`wg.user.${email}`);
    if (!record) {
      alert('User not found. Sign up first.');
      return;
    }
    const stored = JSON.parse(record);
    if (stored.password !== password) {
      alert('Incorrect password');
      return;
    }
    setUser(stored);
    setAuthOpen(false);
  };
  const handleSignOut = () => {
    setUser(null);
    setPage('home');
  };
  const handleDeleteAccount = () => {
    if (!user) return;
    if (confirm('Delete your account? This will remove your profile and data from this device.')) {
      localStorage.removeItem(`wg.user.${user.id}`);
      setUser(null);
      setPage('home');
    }
  };
  const handleResetApp = () => {
    if (confirm('Reset all local data? This will remove posts, favorites and profile.')) {
      localStorage.clear();
      location.reload();
    }
  };

  // Save settings updates from SettingsModal
  const handleSaveSettings = (changes) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = {
        ...prev,
        username: changes.username ?? prev.username,
        whatsapp: changes.whatsapp ?? prev.whatsapp,
        avatar: changes.avatar ?? prev.avatar,
        brands: changes.brands ?? prev.brands,
        preferences: {
          ...(prev.preferences || {}),
          ...(changes.preferences || {}),
        },
      };
      return next;
    });
    setSettingsOpen(false);
  };

  // Post creation logic
  const createPost = (imageDataUrl, imageUrl, caption, watchId) => {
    if (!caption && !imageDataUrl && !imageUrl) {
      alert('Please provide an image or caption');
      return;
    }
    const watch = SEED_WATCHES.find((w) => w.id === watchId);
    const post = {
      id: `post-${Date.now()}`,
      author: user?.username || user?.email || 'Guest',
      image: imageDataUrl || imageUrl || '',
      caption: caption || '',
      watch: watch || null,
      likes: [],
      comments: [],
    };
    setPosts((prev) => [post, ...prev]);
    setNewPostOpen(false);
  };

  // Post actions
  const handleLike = (postId) => {
    if (!user) {
      alert('Sign in to like posts');
      return;
    }
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const liked = p.likes || [];
        if (liked.includes(user.id)) {
          return { ...p, likes: liked.filter((u) => u !== user.id) };
        }
        return { ...p, likes: [...liked, user.id] };
      })
    );
  };
  const handleComment = (postId, text) => {
    if (!user) {
      alert('Sign in to comment');
      return;
    }
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const comments = p.comments || [];
        return {
          ...p,
          comments: [...comments, { author: user.username || user.email, text }],
        };
      })
    );
  };
  const handleDeletePost = (postId) => {
    if (!confirm('Delete this post?')) return;
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  // Favorite watch toggle
  const toggleFavorite = (watchId) => {
    setFavorites((prev) =>
      prev.includes(watchId) ? prev.filter((id) => id !== watchId) : [...prev, watchId]
    );
  };

  // Collections: create, add to collection
  const createCollection = (name) => {
    if (!name.trim()) return;
    setCollections((prev) => [...prev, { name: name.trim(), watchIds: [] }]);
  };
  const addToCollection = (collectionName, watchId) => {
    setCollections((prev) =>
      prev.map((c) =>
        c.name === collectionName && !c.watchIds.includes(watchId)
          ? { ...c, watchIds: [...c.watchIds, watchId] }
          : c
      )
    );
  };

  // Derived lists
  const filteredWatches = useMemo(() => {
    let list = SEED_WATCHES;
    if (query) {
      const q = query.toLowerCase();
      list = list.filter((w) =>
        [w.brand, w.model, w.reference].some((s) => s.toLowerCase().includes(q))
      );
    }
    // Filter by user brand preferences on home page
    if (user?.brands && user.brands.length) {
      list = list.filter((w) => user.brands.includes(w.brand));
    }
    return list;
  }, [query, user]);

  // Filter posts by query (search caption and watch model)
  const filteredPosts = useMemo(() => {
    if (!query) return posts;
    const q = query.toLowerCase();
    return posts.filter((p) => {
      const captionMatch = p.caption.toLowerCase().includes(q);
      const watchMatch = p.watch &&
        [p.watch.brand, p.watch.model, p.watch.reference].some((s) => s.toLowerCase().includes(q));
      return captionMatch || watchMatch;
    });
  }, [posts, query]);

  // UI components for pages
  const renderHome = () => (
    <div className="space-y-6 pb-20">
      {/* Trending section */}
      <div>
        <div className="text-xl font-semibold mb-2">Trending watches</div>
        <div className="grid sm:grid-cols-2 gap-4">
          {filteredWatches.map((w) => (
            <WatchCard
              key={w.id}
              watch={w}
              isFav={favorites.includes(w.id)}
              onFav={toggleFavorite}
              onLive={(watch) => {
                setLiveWatch(watch);
                setLiveSeries(genSeries((watch.estLow + watch.estHigh) / 2));
                setLiveOpen(true);
              }}
            />
          ))}
        </div>
      </div>
      {/* Feed section */}
      <div>
        <div className="text-xl font-semibold mb-2">Feed</div>
        <div className="space-y-4">
          {filteredPosts.map((p) => (
            <PostCard
              key={p.id}
              post={p}
              currentUser={user}
              onLike={handleLike}
              onComment={handleComment}
              onDelete={handleDeletePost}
            />
          ))}
        </div>
      </div>
    </div>
  );
  const renderFavorites = () => (
    <div className="space-y-6 pb-20">
      <div className="text-xl font-semibold mb-2">Favorites</div>
      {favorites.length === 0 && (
        <div className="text-zinc-400">You haven’t added any favorites yet.</div>
      )}
      <div className="grid sm:grid-cols-2 gap-4">
        {favorites.map((id) => {
          const watch = SEED_WATCHES.find((w) => w.id === id);
          if (!watch) return null;
          return (
            <div key={watch.id} className="space-y-2">
              <WatchCard
                watch={watch}
                isFav={true}
                onFav={toggleFavorite}
                onLive={(w) => {
                  setLiveWatch(w);
                  setLiveSeries(genSeries((w.estLow + w.estHigh) / 2));
                  setLiveOpen(true);
                }}
              />
              {collections.length > 0 && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-zinc-400">Add to:</span>
                  <select
                    className="flex-1 bg-zinc-900 border border-white/10 rounded-lg px-2 py-1 text-xs"
                    onChange={(e) => {
                      const colName = e.target.value;
                      if (colName) addToCollection(colName, watch.id);
                      e.target.value = '';
                    }}
                    defaultValue=""
                  >
                    <option value="">Select collection</option>
                    {collections.map((col) => (
                      <option key={col.name} value={col.name}>{col.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {/* Collections management */}
      <div className="mt-6 space-y-4">
        <div className="text-lg font-semibold">Collections</div>
        {/* Form to create a new collection */}
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="New collection name"
            className="flex-1 px-3 py-2 rounded-lg bg-zinc-900 border border-white/10 text-sm"
            value={collectionNameInput}
            onChange={(e) => setCollectionNameInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                createCollection(collectionNameInput);
                setCollectionNameInput('');
              }
            }}
          />
          <button
            onClick={() => {
              createCollection(collectionNameInput);
              setCollectionNameInput('');
            }}
            className="px-3 py-2 rounded-lg border border-amber-400 text-amber-300 hover:bg-amber-400/10"
          >
            Create
          </button>
        </div>
        {/* List collections */}
        {collections.length === 0 && (
          <div className="text-zinc-400 text-sm">No collections yet.</div>
        )}
        {collections.map((col) => (
          <div key={col.name} className="border border-white/10 rounded-lg p-4 space-y-2">
            <div className="text-md font-semibold text-zinc-200">{col.name}</div>
            {col.watchIds.length === 0 && (
              <div className="text-zinc-400 text-sm">Empty collection</div>
            )}
            <div className="grid sm:grid-cols-2 gap-3">
              {col.watchIds.map((id) => {
                const w = SEED_WATCHES.find((sw) => sw.id === id);
                if (!w) return null;
                return (
                  <div key={id} className="text-sm text-zinc-300 flex items-center gap-2">
                    <span>{w.brand} {w.model}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
  // Helper for collections page (unused for now)
  // (collectionNameInput state is declared earlier)

  // Render profile page: show user info and allow sign in/up if guest
  const renderProfile = () => (
    <div className="space-y-6 pb-20">
      {!user && (
        <div className="space-y-4">
          <div className="text-zinc-400">You’re browsing as a guest. Sign in or sign up to save your posts and preferences.</div>
          <button
            onClick={() => setAuthOpen(true)}
            className="px-4 py-2 rounded-lg border border-amber-400 text-amber-300 hover:bg-amber-400/10"
          >
            Sign in / Sign up
          </button>
        </div>
      )}
      {user && (
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt="avatar"
                className="w-16 h-16 rounded-full object-cover border border-white/10"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-zinc-700 flex items-center justify-center text-xl text-zinc-300">
                {user.username?.[0]?.toUpperCase()}
              </div>
            )}
            <div>
              <div className="text-lg font-semibold">{user.username || user.email}</div>
              {user.whatsapp && (
                <a
                  href={user.whatsapp}
                  className="text-sm text-emerald-400 hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </a>
              )}
            </div>
          </div>
          <button
            onClick={() => setSettingsOpen(true)}
            className="px-4 py-2 rounded-lg border border-white/10 text-zinc-300 hover:text-amber-300"
          >
            Edit profile & settings
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen pb-20 max-w-5xl mx-auto px-4 pt-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="text-xs tracking-widest text-zinc-500 uppercase">
          Luxury Watch Community
        </div>
        <div className="text-2xl font-bold text-amber-400">Watchgram</div>
        <div className="flex items-center gap-3">
          {/* Search bar */}
          <input
            type="text"
            placeholder="Search posts, watches, brands…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="hidden sm:block w-64 bg-zinc-900 border border-white/10 rounded-full px-3 py-1.5 text-sm placeholder-zinc-500 focus:outline-none"
          />
          {/* Create post button */}
          <button
            onClick={() => {
              if (!user) {
                alert('Sign in to create a post');
                return;
              }
              setNewPostOpen(true);
            }}
            className="px-3 py-1.5 rounded-full border border-amber-400 text-amber-300 hover:bg-amber-400/10 text-sm"
          >
            + Post
          </button>
        </div>
      </div>
      {/* Small search bar on mobile */}
      <div className="sm:hidden mb-4">
        <input
          type="text"
          placeholder="Search…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full bg-zinc-900 border border-white/10 rounded-full px-3 py-1.5 text-sm placeholder-zinc-500 focus:outline-none"
        />
      </div>
      {/* Pages */}
      {page === 'home' && renderHome()}
      {page === 'favorites' && renderFavorites()}
      {page === 'profile' && renderProfile()}
      {/* Collections page intentionally omitted; we manage collections under Favorites */}
      {/* Navigation bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-black/80 backdrop-blur border-t border-white/10">
        <div className="max-w-5xl mx-auto flex justify-around py-3 text-sm">
          {[
            ['home', 'Home'],
            ['favorites', 'Favorites'],
            ['profile', user ? 'Profile' : 'Guest'],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setPage(key)}
              className={`px-3 py-1 rounded-md ${
                page === key ? 'text-amber-400' : 'text-zinc-400 hover:text-amber-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {/* Modals */}
      {/* Auth modal: sign in or sign up */}
      {authOpen && (
        <Modal open={authOpen} onClose={() => setAuthOpen(false)} title="Sign in / Sign up">
          <AuthForm
            onSignIn={handleSignIn}
            onSignUp={handleSignUp}
          />
        </Modal>
      )}
      {/* New post modal */}
      {newPostOpen && (
        <Modal open={newPostOpen} onClose={() => setNewPostOpen(false)} title="Create post">
          <NewPostForm onSubmit={createPost} watches={SEED_WATCHES} />
        </Modal>
      )}
      {/* Live price modal */}
      {liveOpen && liveWatch && (
        <Modal open={liveOpen} onClose={() => setLiveOpen(false)} title={`${liveWatch.brand} ${liveWatch.model} price`}>
          <PriceChart series={liveSeries} currency={user?.preferences?.currency || 'USD'} />
        </Modal>
      )}
      {/* Settings modal */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        user={user || { email: '', username: '', whatsapp: '' }}
        onSave={handleSaveSettings}
        onSignOut={handleSignOut}
        onDelete={handleDeleteAccount}
        onReset={handleResetApp}
      />
    </div>
  );
}

// Authentication form component. Provides sign in and sign up flows.
function AuthForm({ onSignIn, onSignUp }) {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  return (
    <div className="space-y-4">
      <div className="flex justify-center gap-4 text-sm">
        <button
          className={`px-3 py-1 rounded-full border ${
            mode === 'signin' ? 'border-amber-400 text-amber-300' : 'border-white/10 text-zinc-400 hover:text-amber-300'
          }`}
          onClick={() => setMode('signin')}
        >
          Sign in
        </button>
        <button
          className={`px-3 py-1 rounded-full border ${
            mode === 'signup' ? 'border-amber-400 text-amber-300' : 'border-white/10 text-zinc-400 hover:text-amber-300'
          }`}
          onClick={() => setMode('signup')}
        >
          Sign up
        </button>
      </div>
      <div className="space-y-3">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/10 text-sm"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/10 text-sm"
        />
        {mode === 'signup' && (
          <>
            <input
              type="text"
              placeholder="Username (optional)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/10 text-sm"
            />
            <input
              type="text"
              placeholder="WhatsApp link (optional)"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/10 text-sm"
            />
          </>
        )}
        <button
          onClick={() => {
            if (mode === 'signin') onSignIn(email, password);
            else onSignUp(email, password, username, whatsapp);
          }}
          className="w-full px-4 py-2 rounded-lg border border-amber-400 text-amber-300 hover:bg-amber-400/10"
        >
          {mode === 'signin' ? 'Sign in' : 'Sign up'}
        </button>
      </div>
    </div>
  );
}

// New post form. Allows the user to choose an image via ImagePicker, write a caption,
// and select a watch reference from the provided list.
function NewPostForm({ onSubmit, watches }) {
  const [imageDataUrl, setImageDataUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [watchId, setWatchId] = useState('');
  return (
    <div className="space-y-4">
      <ImagePicker
        value=""
        onChange={({ dataUrl, url }) => {
          setImageDataUrl(dataUrl || '');
          setImageUrl(url || '');
        }}
        placeholder="Image URL (leave blank to upload)"
      />
      <textarea
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        placeholder="Caption"
        className="w-full h-24 px-3 py-2 rounded-lg bg-zinc-900 border border-white/10 text-sm"
      />
      <div>
        <div className="text-sm text-zinc-400 mb-1">Select watch (optional)</div>
        <select
          value={watchId}
          onChange={(e) => setWatchId(e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/10 text-sm"
        >
          <option value="">-- None --</option>
          {watches.map((w) => (
            <option key={w.id} value={w.id}>
              {w.brand} {w.model} ({w.reference})
            </option>
          ))}
        </select>
      </div>
      <button
        onClick={() => {
          onSubmit(imageDataUrl, imageUrl, caption, watchId);
        }}
        className="w-full px-4 py-2 rounded-lg border border-amber-400 text-amber-300 hover:bg-amber-400/10"
      >
        Post
      </button>
    </div>
  );
}