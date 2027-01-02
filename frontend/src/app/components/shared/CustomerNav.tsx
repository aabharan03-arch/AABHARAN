import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router';
import { Menu, Search, X, User, LogOut } from 'lucide-react';
import type { CustomerCatalog } from '../../lib/useCustomerCatalog';
import { ProductSearch } from './ProductSearch';

// Import your logo from the assets folder. 
import logo from '../asserts/logo3.png';

interface AuthUser {
  userId: string;
  email: string;
  name?: string;
  username?: string;
}

export function CustomerNav({ catalog }: { catalog: CustomerCatalog }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchButton = useRef<HTMLButtonElement>(null);

  function closeSearch() {
    setSearchOpen(false);
    requestAnimationFrame(() => searchButton.current?.focus({ preventScroll: true }));
  }

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 768px)');
    function resetMobileNav() {
      setMenuOpen(false);
      setSearchOpen(false);
    }
    desktop.addEventListener('change', resetMobileNav);
    return () => desktop.removeEventListener('change', resetMobileNav);
  }, []);

  // --- Auth & Modal State ---
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  const navigate = useNavigate();

  // Fallback display name if `name` isn't set on the account
  const displayName = user?.name || user?.username || user?.email;

  // --- CHECK AUTHENTICATION ON MOUNT ---
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setIsLoggedIn(false);
        setAuthLoading(false);
        return;
      }

      try {
        const res = await fetch('https://aabharan.vercel.app/api/customer/me', {
          method: 'GET',
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          const data = await res.json();
          setIsLoggedIn(true);
          setUser(data.user);
        } else {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setIsLoggedIn(false);
          setUser(null);
        }
      } catch (err) {
        setIsLoggedIn(false);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    }; 
    checkAuth();
  }, []);

  // --- LOGOUT ---
  const handleLogoutConfirm = async () => {
    try {
      const token = localStorage.getItem('token');

      if (token) {
        await fetch('https://aabharan.vercel.app/api/customer/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    } catch (error) {
      console.error("Logout failed", error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setIsLoggedIn(false);
      setUser(null);
      setShowLogoutModal(false);
      setMenuOpen(false);
      navigate('/');
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#04091E] border-b border-white/10 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between md:hidden text-white">
            {searchOpen ? (
              <div className="flex w-full items-center gap-1">
                <div className="min-w-0 flex-1">
                  <ProductSearch catalog={catalog} autoFocus onDismiss={closeSearch} />
                </div>
                <button type="button" aria-label="Close search" onClick={closeSearch}
                  className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-white/10">
                  <X size={22} />
                </button>
              </div>
            ) : (
              <>
                <div className="flex w-22">
                  <button type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                    aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}
                    className="grid size-11 place-items-center">
                    {menuOpen ? <X size={22} /> : <Menu size={22} />}
                  </button>
                  <button type="button" ref={searchButton} aria-label="Open search"
                    className="grid size-11 place-items-center"
                    onClick={() => { setMenuOpen(false); setSearchOpen(true); }}>
                    <Search size={20} />
                  </button>
                </div>
                <Link to="/" aria-label="Aabharan home" onClick={() => setMenuOpen(false)}>
                  <img src={logo} alt="" className="h-14 w-20 object-contain" />
                </Link>
                <div className="flex w-22 justify-end">
                  <Link to={isLoggedIn ? '/profile' : '/auth'} state={{ user }}
                    aria-label={isLoggedIn ? 'My profile' : 'Log in'}
                    onClick={() => setMenuOpen(false)} className="grid size-11 place-items-center">
                    <span className="grid size-8 place-items-center rounded-full border border-white/20 bg-white/10">
                      {isLoggedIn && displayName ? displayName[0].toUpperCase() : <User size={17} />}
                    </span>
                  </Link>
                </div>
              </>
            )}
          </div>

          <div className="hidden md:flex items-center gap-8 h-20">
            <img src={logo} alt="Aabharan Logo" className="h-17 w-22 object-cover" />
            <div className="min-w-0 flex-1 max-w-2xl ml-4">
              <ProductSearch catalog={catalog} />
            </div>

            {/* Desktop nav links */}
            <nav className="hidden lg:flex items-center gap-1">
              {[
                { label: 'Home', to: '/' },
                { label: 'About', to: '/about' },
                { label: 'Contact', to: '/contact' },
              ].map(item => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="px-4 py-2 text-sm font-medium text-white/70 hover:text-white hover:bg-white/5 transition-all rounded-full"
                  style={{ fontFamily: 'var(--font-family-sans)' }}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* --- AUTH BUTTONS (DESKTOP) --- */}
            <div className="hidden md:flex items-center gap-3 flex-shrink-0 ml-auto">
              {authLoading ? (
                <div className="w-[160px] h-9" aria-hidden="true" />
              ) : isLoggedIn ? (
                <>
                  {/* Updated Link passing user state */}
                  <Link
                    to="/profile"
                    state={{ user }}
                    className="flex items-center gap-2 px-3 py-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                    title="Profile"
                  >
                    <User size={20} />
                    {displayName && (
                      <span
                        className="text-sm font-medium text-white/90 max-w-[120px] truncate"
                        style={{ fontFamily: 'var(--font-family-sans)' }}
                      >
                        {displayName}
                      </span>
                    )}
                  </Link>
                  <div className="w-px h-6 bg-white/10 mx-1 hidden lg:block"></div>
                  <button
                    onClick={() => setShowLogoutModal(true)}
                    className="px-6 py-2 bg-red-600/20 border border-red-500/40 text-red-400 text-sm font-medium rounded-full hover:bg-red-600 hover:text-white transition-all flex items-center gap-2"
                    style={{ fontFamily: 'var(--font-family-sans)' }}
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/auth"
                    className="px-6 py-2 bg-white text-[#04091E] text-sm font-semibold rounded-full hover:bg-gray-200 transition-all shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                    style={{ fontFamily: 'var(--font-family-sans)' }}
                  >
                    Login
                  </Link>
                  <Link
                    to="/auth?tab=signup"
                    className="px-6 py-2 border border-white/20 text-white text-sm font-medium rounded-full hover:bg-white/5 hover:border-white/40 transition-all"
                    style={{ fontFamily: 'var(--font-family-sans)' }}
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>

          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden absolute top-full inset-x-0 max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-white/10 bg-[#04091E] w-full shadow-2xl z-50">
            <div className="p-6 flex flex-col gap-6">
              <nav className="flex flex-col gap-2">
                {[
                  { label: 'Home', to: '/' },
                  { label: 'Nearby Stores', to: '/nearby-stores' },
                  { label: 'About', to: '/about' },
                  { label: 'Contact', to: '/contact' },
                ].map(item => (
                  <Link
                    key={item.label}
                    to={item.to}
                    className="text-base font-medium text-white/80 py-3 px-4 rounded-xl hover:text-white hover:bg-white/5 transition-colors"
                    style={{ fontFamily: 'var(--font-family-sans)' }}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>

              {/* --- AUTH BUTTONS (MOBILE) --- */}
              <div className="flex gap-4 pt-4 border-t border-white/10 mt-2">
                {authLoading ? (
                  <div className="flex-1 h-12" aria-hidden="true" />
                ) : isLoggedIn ? (
                  <>
                    <Link
                      to="/profile"
                      state={{ user }}
                      className="flex-1 flex items-center gap-2 p-3 bg-white/5 text-white rounded-xl hover:bg-white/10 transition-colors"
                      onClick={() => setMenuOpen(false)}
                    >
                      <User size={20} />
                      {displayName && (
                        <span
                          className="text-sm font-medium truncate"
                          style={{ fontFamily: 'var(--font-family-sans)' }}
                        >
                          {displayName}
                        </span>
                      )}
                    </Link>
                    <button
                      onClick={() => setShowLogoutModal(true)}
                      className="flex-1 py-3 text-center bg-red-600/90 text-white font-semibold text-sm rounded-xl transition-colors hover:bg-red-700 flex items-center justify-center gap-2"
                      style={{ fontFamily: 'var(--font-family-sans)' }}
                    >
                      <LogOut size={18} />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/auth" className="flex-1 py-3 text-center bg-white text-[#04091E] font-semibold text-sm rounded-xl transition-colors hover:bg-gray-200" style={{ fontFamily: 'var(--font-family-sans)' }} onClick={() => setMenuOpen(false)}>Login</Link>
                    <Link to="/auth?tab=signup" className="flex-1 py-3 text-center border border-white/20 text-white font-medium text-sm rounded-xl transition-colors hover:bg-white/5" style={{ fontFamily: 'var(--font-family-sans)' }} onClick={() => setMenuOpen(false)}>Sign Up</Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* --- LOGOUT CONFIRMATION MODAL --- */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#0c122b] border border-white/10 rounded-2xl w-full max-w-sm p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-white mb-2" style={{ fontFamily: 'var(--font-family-sans)' }}>
              Confirm Logout
            </h3>
            <p className="text-sm text-white/60 mb-6" style={{ fontFamily: 'var(--font-family-sans)' }}>
              Are you sure you want to log out? You will need to sign in again to access your account.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 py-2.5 border border-white/20 text-white hover:bg-white/10 text-sm font-medium rounded-xl transition-colors"
                style={{ fontFamily: 'var(--font-family-sans)' }}
              >
                No, Stay
              </button>
              <button
                onClick={handleLogoutConfirm}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl transition-colors"
                style={{ fontFamily: 'var(--font-family-sans)' }}
              >
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}