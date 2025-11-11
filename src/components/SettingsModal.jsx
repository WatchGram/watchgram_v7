import { useEffect, useState } from 'react';
import ImagePicker from './ImagePicker.jsx';

/**
 * SettingsModal displays user settings in a multi-tab modal. Tabs include
 * Account, Profile, Preferences, Notifications and Privacy. It persists
 * changes via onSave and provides sign out, delete and reset hooks.
 */
export default function SettingsModal({
  open,
  onClose,
  user,
  onSave,
  onSignOut,
  onDelete,
  onReset,
}) {
  const tabs = ['Account', 'Profile', 'Preferences', 'Notifications', 'Privacy'];
  const [activeTab, setActiveTab] = useState('Account');
  // Local editable state derived from user prop. Use useEffect to sync
  // when the modal opens.
  const [username, setUsername] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [avatar, setAvatar] = useState('');
  const [brands, setBrands] = useState([]);
  const [currency, setCurrency] = useState('USD');
  const [theme, setTheme] = useState('dark');
  const [notifications, setNotifications] = useState({
    likes: true,
    comments: true,
    follows: true,
    priceAlerts: true,
  });
  const [privacy, setPrivacy] = useState({
    privateProfile: false,
    allowDMs: true,
  });

  useEffect(() => {
    if (open && user) {
      setUsername(user.username || '');
      setWhatsapp(user.whatsapp || '');
      setAvatar(user.avatar || '');
      setBrands(user.brands || []);
      setCurrency((user.preferences && user.preferences.currency) || 'USD');
      setTheme((user.preferences && user.preferences.theme) || 'dark');
      setNotifications(
        (user.preferences && user.preferences.notifications) || {
          likes: true,
          comments: true,
          follows: true,
          priceAlerts: true,
        }
      );
      setPrivacy(
        (user.preferences && user.preferences.privacy) || {
          privateProfile: false,
          allowDMs: true,
        }
      );
    }
    // Reset tab on open
    if (open) setActiveTab('Account');
  }, [open, user]);

  const updateNotification = (key, value) => {
    setNotifications((prev) => ({ ...prev, [key]: value }));
  };

  const updatePrivacy = (key, value) => {
    setPrivacy((prev) => ({ ...prev, [key]: value }));
  };

  const allBrands = ['Rolex', 'Patek Philippe', 'Audemars Piguet', 'Vacheron Constantin', 'Richard Mille', 'Omega', 'Cartier', 'IWC'];

  const toggleBrand = (brand) => {
    setBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const handleSave = () => {
    if (onSave) {
      onSave({
        username,
        whatsapp,
        avatar,
        brands,
        preferences: {
          currency,
          theme,
          notifications,
          privacy,
        },
      });
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose}></div>
      <div className="relative w-full sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-zinc-950">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="text-xl font-semibold text-zinc-200">Settings</div>
          <button
            className="text-zinc-400 hover:text-amber-400"
            onClick={onClose}
          >
            ✕
          </button>
        </div>
        {/* Tab navigation */}
        <div className="flex px-5 pt-3 gap-3 overflow-x-auto text-sm">
          {tabs.map((t) => (
            <button
              key={t}
              className={`px-3 py-1.5 rounded-full border ${
                activeTab === t
                  ? 'border-amber-400 text-amber-300'
                  : 'border-white/10 text-zinc-400 hover:text-zinc-200'
              }`}
              onClick={() => setActiveTab(t)}
            >
              {t}
            </button>
          ))}
        </div>
        {/* Content */}
        <div className="p-5 space-y-6">
          {/* Account */}
          {activeTab === 'Account' && (
            <div className="space-y-4">
              <div>
                <div className="text-sm text-zinc-400 mb-1">Email</div>
                <div className="px-3 py-2 rounded-lg bg-zinc-900 border border-white/10 text-zinc-400">
                  {user.email}
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={onSignOut}
                  className="flex-1 px-4 py-2 rounded-lg border border-white/10 text-zinc-300 hover:text-amber-300"
                >
                  Sign out
                </button>
                <button
                  onClick={onDelete}
                  className="flex-1 px-4 py-2 rounded-lg border border-red-400 text-red-300 hover:bg-red-800/20"
                >
                  Delete account
                </button>
              </div>
              <div>
                <button
                  onClick={onReset}
                  className="w-full mt-2 px-4 py-2 rounded-lg border border-white/10 text-zinc-300 hover:text-amber-300"
                >
                  Reset App
                </button>
              </div>
            </div>
          )}
          {/* Profile */}
          {activeTab === 'Profile' && (
            <div className="space-y-4">
              <div>
                <div className="text-sm text-zinc-400 mb-1">Username</div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/10 text-sm"
                />
              </div>
              <div>
                <div className="text-sm text-zinc-400 mb-1">WhatsApp</div>
                <input
                  type="text"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="https://wa.me/..."
                  className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/10 text-sm"
                />
              </div>
              <div>
                <div className="text-sm text-zinc-400 mb-1">Profile photo</div>
                <ImagePicker
                  value={avatar}
                  onChange={({ dataUrl, url }) => {
                    setAvatar(dataUrl || url);
                  }}
                  placeholder="Image URL (optional)"
                />
              </div>
            </div>
          )}
          {/* Preferences */}
          {activeTab === 'Preferences' && (
            <div className="space-y-6">
              <div>
                <div className="text-sm text-zinc-400 mb-2">Favorite brands</div>
                <div className="flex flex-wrap gap-2">
                  {allBrands.map((b) => (
                    <button
                      key={b}
                      onClick={() => toggleBrand(b)}
                      className={`px-3 py-1.5 rounded-full border text-sm ${
                        brands.includes(b)
                          ? 'border-amber-400 text-amber-300'
                          : 'border-white/10 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <div className="text-sm text-zinc-400 mb-1">Currency</div>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/10 text-sm"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="CHF">CHF</option>
                    <option value="GBP">GBP</option>
                  </select>
                </div>
                <div>
                  <div className="text-sm text-zinc-400 mb-1">Theme</div>
                  <select
                    value={theme}
                    onChange={(e) => setTheme(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-white/10 text-sm"
                  >
                    <option value="dark">Dark</option>
                    <option value="system">System</option>
                  </select>
                </div>
              </div>
            </div>
          )}
          {/* Notifications */}
          {activeTab === 'Notifications' && (
            <div className="space-y-4">
              {[
                ['likes', 'Likes'],
                ['comments', 'Comments'],
                ['follows', 'Follows'],
                ['priceAlerts', 'Price alerts'],
              ].map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg bg-zinc-900 border border-white/10"
                >
                  <input
                    type="checkbox"
                    checked={!!notifications[key]}
                    onChange={(e) => updateNotification(key, e.target.checked)}
                  />
                  <span className="text-sm text-zinc-300">{label}</span>
                </label>
              ))}
            </div>
          )}
          {/* Privacy */}
          {activeTab === 'Privacy' && (
            <div className="space-y-4">
              <label className="flex items-center gap-3 px-3 py-2 rounded-lg bg-zinc-900 border border-white/10">
                <input
                  type="checkbox"
                  checked={privacy.privateProfile}
                  onChange={(e) => updatePrivacy('privateProfile', e.target.checked)}
                />
                <span className="text-sm text-zinc-300">Private profile</span>
              </label>
              <label className="flex items-center gap-3 px-3 py-2 rounded-lg bg-zinc-900 border border-white/10">
                <input
                  type="checkbox"
                  checked={privacy.allowDMs}
                  onChange={(e) => updatePrivacy('allowDMs', e.target.checked)}
                />
                <span className="text-sm text-zinc-300">Allow DMs</span>
              </label>
            </div>
          )}
          <div className="pt-4">
            <button
              onClick={handleSave}
              className="w-full px-4 py-3 rounded-lg border border-amber-400 text-amber-300 hover:bg-amber-400/10"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}