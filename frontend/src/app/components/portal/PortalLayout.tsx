import { useState, useEffect, useRef } from 'react';
import {
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router';

import {
  SecondaryNav,
  SecondaryNavItem,
  Avatar,
} from '@figma/astraui';

import {
  Menu,
  Package,
  Settings2,
  MessageSquare,
  LogOut,
  X,
  Tags,
  Gem,
  Images,
} from 'lucide-react';

import { ENQUIRIES } from '../data/mockData';

// Base API endpoint for store admin actions
const API_BASE_URL =
  'https://aabharan.vercel.app/api/storeadmin';

// ---------------------------------------------------------------------------
// Design tokens
// ---------------------------------------------------------------------------

const T = {
  ivory: '#f9f7ee',
  ivoryShade: '#eeead9',

  navy: '#0f1428',
  navySoft: '#1b2140',

  gold: '#c9a44c',
  goldSoft: '#e4d6ab',

  textMuted: '#9aa0b4',
  textFaint: '#6d7286',

  danger: '#b0473f',
  dangerSoft: '#f6e3e1',
};

interface StoreAdminUser {
  id: string;
  email: string;
  name?: string;
  status: string;
  role: string;
}

export function PortalLayout() {
  const location = useLocation();
  const drawer = useRef<HTMLDialogElement>(null);
  const content = useRef<HTMLElement>(null);

  useEffect(() => {
    drawer.current?.close();
    content.current?.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const closeDrawer = () => drawer.current?.close();
    desktop.addEventListener('change', closeDrawer);
    return () => desktop.removeEventListener('change', closeDrawer);
  }, []);
  const navigate = useNavigate();

  const newEnquiries = ENQUIRIES.filter(
    (e) => e.status === 'New'
  ).length;

  const [logoutConfirmOpen, setLogoutConfirmOpen] =
    useState(false);

  const [user, setUser] =
    useState<StoreAdminUser | null>(null);

  const [loadingUser, setLoadingUser] =
    useState(true);

  const [isLoggingOut, setIsLoggingOut] =
    useState(false);

  // ============================================================
  // SIDEBAR ITEMS
  // ============================================================

  const secondaryNavItems = [
    {
      icon: Package,
      path: '/portal/products',
      label: 'Products',
    },
    {
      icon: Settings2,
      path: '/portal/store',
      label: 'Store Settings',
    },
    {
      icon: MessageSquare,
      path: '/portal/enquiries',
      label: 'Enquiries',
    },
    {
      icon: Tags,
      path: '/portal/categories',
      label: 'Categories',
    },
    {
      icon: Gem,
      path: '/portal/metal-types',
      label: 'Metal Type',
    },
    {
      icon: Images,
      path: '/portal/store-imgs',
      label: 'Store Images',
    },
  ];

  // ============================================================
  // IMPORTANT:
  // Correct active-route matching.
  //
  // /portal/store
  // should NOT become active when current page is:
  // /portal/store-imgs
  // ============================================================

  function isRouteActive(path: string) {
    // exact route
    if (location.pathname === path) {
      return true;
    }

    // child route only
    // Example:
    // /portal/products/123
    // activates /portal/products
    //
    // But:
    // /portal/store-imgs
    // DOES NOT activate /portal/store
    return location.pathname.startsWith(
      `${path}/`
    );
  }

  // ============================================================
  // AUTH
  // ============================================================

  function getAuthToken(): string | null {
    return (
      localStorage.getItem(
        'storeadmin_token'
      ) ||
      sessionStorage.getItem(
        'storeadmin_token'
      )
    );
  }

  function clearAuthSession() {
    localStorage.removeItem(
      'storeadmin_token'
    );

    localStorage.removeItem(
      'storeadmin_user'
    );

    sessionStorage.removeItem(
      'storeadmin_token'
    );

    sessionStorage.removeItem(
      'storeadmin_user'
    );

    navigate('/portal/login', {
      replace: true,
    });
  }

  // ============================================================
  // VERIFY SESSION
  // ============================================================

  useEffect(() => {
    async function verifySession() {
      const token = getAuthToken();

      if (!token) {
        clearAuthSession();
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/me`,
          {
            method: 'GET',

            headers: {
              Authorization:
                `Bearer ${token}`,

              'Content-Type':
                'application/json',
            },
          }
        );

        if (!response.ok) {
          clearAuthSession();
          return;
        }

        const data =
          await response.json();

        setUser(data.storeAdmin);
      } catch (err) {
        console.error(
          'Session verification failed:',
          err
        );

        clearAuthSession();
      } finally {
        setLoadingUser(false);
      }
    }

    verifySession();
  }, []);

  // ============================================================
  // LOGOUT
  // ============================================================

  async function confirmLogout() {
    setIsLoggingOut(true);

    const token = getAuthToken();

    if (token) {
      try {
        await fetch(
          `${API_BASE_URL}/logout`,
          {
            method: 'POST',

            headers: {
              Authorization:
                `Bearer ${token}`,

              'Content-Type':
                'application/json',
            },
          }
        );
      } catch (err) {
        console.error(
          'Logout error:',
          err
        );
      }
    }

    setLogoutConfirmOpen(false);
    setIsLoggingOut(false);

    clearAuthSession();

    localStorage.clear();
    sessionStorage.clear();
  }

  const adminName =
    user?.name || 'Suvarna';

  const getUserInitials = (): string => {
    if (adminName) {
      const parts =
        adminName
          .trim()
          .split(' ');

      if (parts.length >= 2) {
        return (
          parts[0][0] +
          parts[1][0]
        ).toUpperCase();
      }

      return adminName
        .substring(0, 2)
        .toUpperCase();
    }

    if (user?.email) {
      return user.email
        .substring(0, 2)
        .toUpperCase();
    }

    return 'SU';
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (loadingUser) {
    return (
      <div
        className="flex h-screen w-screen items-center justify-center"
        style={{
          backgroundColor: T.navy,
        }}
      >
        <div className="flex flex-col items-center gap-4">

          <svg
            className="animate-spin h-8 w-8 text-[#c9a44c]"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />

            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>

          <span
            style={{
              color: T.ivory,
              fontSize: '14px',
              fontFamily:
                'Inter, sans-serif',
            }}
          >
            Loading partner portal...
          </span>
        </div>
      </div>
    );
  }

  // ============================================================
  // PAGE
  // ============================================================

  return (
    <div
      className="portal-shell flex flex-col lg:flex-row h-screen overflow-hidden"
      style={{
        backgroundColor: T.ivory,
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600&display=swap');

        /* ================================================
           SIDEBAR
        ================================================= */

        .portal-shell { height: 100dvh; }
        .portal-content { --gutter: 24px; padding: var(--gutter); overflow-wrap: anywhere; }
        .portal-content :where(input, textarea, select) { min-width: 0; max-width: 100%; }
        .portal-content :where(.flex, .grid) > :where(div, section, form) { min-width: 0; }
        .portal-shell .fixed.inset-0 > div:first-child {
          max-height: calc(100dvh - 32px);
          overflow-y: auto;
        }
        @media (max-width: 639px) {
          .portal-content { --gutter: 14px; }
          .portal-content :is(input, textarea, select) { font-size: 16px !important; }
          .portal-shell .fixed.inset-0 { padding: 10px; }
          .portal-content .flex.justify-between { flex-wrap: wrap; row-gap: 10px; }
          .portal-content .sticky { position: static; }
        }
        @media (max-height: 540px) {
          .portal-content .sticky { position: static; }
        }
        .portal-sidebar {
          background-color: ${T.navy} !important;
          border-right: 1px solid ${T.navySoft};
        }

        .portal-sidebar,
        .portal-sidebar * {
          color: ${T.textMuted};
        }

        .portal-sidebar button svg,
        .portal-sidebar [role="button"] svg {
          color: ${T.textMuted} !important;
          stroke: ${T.textMuted} !important;
        }

        /* Hover */

        .portal-sidebar button:hover,
        .portal-sidebar [role="button"]:hover {
          background-color: ${T.navySoft} !important;
        }

        .portal-sidebar button:hover *,
        .portal-sidebar [role="button"]:hover * {
          color: ${T.ivory} !important;
          stroke: ${T.ivory} !important;
        }

        /* ================================================
           ONLY ONE ACTIVE ITEM
        ================================================= */

        .portal-sidebar [data-active="true"],
        .portal-sidebar [aria-current="true"] {
          background-color: ${T.ivory} !important;
          box-shadow:
            inset 4px 0 0 ${T.gold};
        }

        .portal-sidebar [data-active="true"] *,
        .portal-sidebar [aria-current="true"] * {
          color: ${T.navy} !important;
          stroke: ${T.gold} !important;
          font-weight: 600 !important;
        }

        /* Smoother item transitions */

        .portal-sidebar button,
        .portal-sidebar [role="button"] {
          transition:
            background-color 160ms ease,
            color 160ms ease,
            transform 160ms ease;
        }

        .portal-sidebar button:hover,
        .portal-sidebar [role="button"]:hover {
          transform: translateX(1px);
        }
      `}</style>

      {/* ==================================================
          SIDEBAR
      ================================================== */}

      <div className="flex lg:hidden shrink-0 items-center gap-3 bg-[#0f1428] text-white px-3 py-2">
        <button type="button" aria-label="Open portal menu" aria-haspopup="dialog"
          className="p-2.5 rounded-lg bg-white/10" onClick={() => drawer.current?.showModal()}>
          <Menu size={22} />
        </button>
        <span className="truncate text-lg font-semibold">{adminName}'s <span style={{ color: T.gold }}>Portal</span></span>
      </div>
      <dialog ref={drawer} aria-label="Store admin navigation"
        className="fixed inset-0 m-0 h-dvh max-h-none w-80 max-w-[90vw] bg-[#0f1428] text-white backdrop:bg-black/50"
        onClick={event => { if (event.target === event.currentTarget) drawer.current?.close(); }}>
        <div className="min-h-full flex flex-col gap-5 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-semibold">{adminName}'s Portal</span>
            <button type="button" aria-label="Close portal menu" className="p-3" onClick={() => drawer.current?.close()}><X size={20} /></button>
          </div>
          <nav className="flex flex-col gap-1">
            {secondaryNavItems.map(({ path, label, icon: Icon }) => (
              <button key={path} type="button" aria-current={isRouteActive(path) ? 'page' : undefined}
                className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-left aria-[current=page]:bg-white/10 aria-[current=page]:text-[#e3c476]"
                onClick={() => { drawer.current?.close(); navigate(path); }}>
                <Icon size={19} />{label}
              </button>
            ))}
          </nav>
          <button type="button" className="mt-auto flex items-center gap-3 p-4 border-t border-white/15"
            onClick={() => { drawer.current?.close(); setLogoutConfirmOpen(true); }}>
            <LogOut size={19} /> Log out
          </button>
        </div>
      </dialog>

      <div
        className="portal-sidebar hidden lg:flex flex-col overflow-y-auto"
        style={{
          width: '260px',
          flexShrink: 0,
        }}
      >
        <SecondaryNav
          title={
            <span
              style={{
                fontFamily:
                  'Fraunces, serif',
                fontWeight: 600,
                color: T.ivory,
                fontSize: '22px',
                letterSpacing:
                  '-0.01em',
              }}
            >
              {adminName}'s{' '}

              <span
                style={{
                  color: T.gold,
                }}
              >
                Portal
              </span>
            </span>
          }
        >

          {/* ============================================
              NAVIGATION
          ============================================ */}

          {secondaryNavItems.map(
            (item) => {
              const Icon = item.icon;

              const isActive =
                isRouteActive(
                  item.path
                );

              return (
                <SecondaryNavItem
                  key={item.path}

                  icon={
                    <Icon
                      className="size-full"
                      strokeWidth={1.6}
                      color={
                        isActive
                          ? T.gold
                          : T.textMuted
                      }
                    />
                  }

                  label={
                    item.label ===
                      'Enquiries' &&
                    newEnquiries > 0
                      ? `Enquiries (${newEnquiries})`
                      : item.label
                  }

                  active={isActive}

                  onClick={() =>
                    navigate(
                      item.path
                    )
                  }
                />
              );
            }
          )}

          {/* ==================================================
              FOOTER
          ================================================== */}

          <div
            className="mt-auto flex items-center justify-between pt-lg"
            style={{
              borderTop:
                `1px solid ${T.navySoft}`,
            }}
          >
            <div className="flex items-center gap-md min-w-0 pr-2">

              <Avatar
                type="initial"
                initials={
                  getUserInitials()
                }
                size="medium"
                shape="circle"
                style={{
                  backgroundColor:
                    T.gold,

                  color:
                    T.navy,
                }}
              />

              <div className="flex flex-col min-w-0">

                <span
                  className="truncate"
                  style={{
                    fontSize:
                      '13px',

                    color:
                      T.ivory,

                    fontWeight:
                      500,
                  }}
                >
                  {adminName}
                </span>

                <span
                  className="truncate"
                  style={{
                    fontSize:
                      '11px',

                    color:
                      T.textFaint,
                  }}
                >
                  Store Admin
                </span>
              </div>
            </div>

            <button
              onClick={() =>
                setLogoutConfirmOpen(
                  true
                )
              }
              aria-label="Logout"
              style={{
                background:
                  'none',

                border:
                  'none',

                cursor:
                  'pointer',

                padding:
                  '6px',
              }}
            >
              <LogOut
                size={18}
                strokeWidth={1.5}
                color={
                  T.textMuted
                }
              />
            </button>
          </div>
        </SecondaryNav>
      </div>

      {/* ==================================================
          MAIN CONTENT
      ================================================== */}

      <main
        ref={content}
        className="portal-content min-w-0 min-h-0 flex-1 overflow-y-auto"
        style={{
          backgroundColor: T.ivory,
        }}
      >
        <Outlet
          context={{ user }}
        />
      </main>

      {/* ==================================================
          LOGOUT CONFIRMATION
      ================================================== */}

      {logoutConfirmOpen && (
        <div
          className="fixed inset-0 flex items-center justify-center p-lg"
          style={{
            backgroundColor:
              'rgba(4, 9, 30, 0.6)',

            zIndex: 200,
          }}
          onClick={() =>
            !isLoggingOut &&
            setLogoutConfirmOpen(
              false
            )
          }
        >
          <div
            onClick={(e) =>
              e.stopPropagation()
            }
            style={{
              backgroundColor:
                '#ffffff',

              borderRadius:
                '20px',

              width:
                '100%',

              maxWidth:
                '380px',

              border:
                `1px solid ${T.ivoryShade}`,

              boxShadow:
                '0 24px 60px rgba(4, 9, 30, 0.3)',

              overflow:
                'hidden',
            }}
          >
            {/* HEADER */}

            <div
              className="flex items-center justify-between"
              style={{
                padding:
                  '20px 24px',

                borderBottom:
                  `1px solid ${T.ivoryShade}`,
              }}
            >
              <h2
                style={{
                  fontFamily:
                    'Fraunces, serif',

                  fontSize:
                    '18px',

                  fontWeight:
                    500,

                  color:
                    T.navy,
                }}
              >
                Log Out
              </h2>

              <button
                onClick={() =>
                  setLogoutConfirmOpen(
                    false
                  )
                }
                disabled={
                  isLoggingOut
                }
                aria-label="Close"
                style={{
                  width:
                    '28px',

                  height:
                    '28px',

                  borderRadius:
                    '8px',

                  display:
                    'flex',

                  alignItems:
                    'center',

                  justifyContent:
                    'center',

                  backgroundColor:
                    T.ivory,

                  border:
                    'none',

                  cursor:
                    'pointer',
                }}
              >
                <X
                  size={15}
                  color={
                    T.navy
                  }
                />
              </button>
            </div>

            {/* BODY */}

            <div
              className="flex flex-col items-center text-center gap-md"
              style={{
                padding:
                  '28px 24px',
              }}
            >
              <div
                style={{
                  width:
                    '48px',

                  height:
                    '48px',

                  borderRadius:
                    '50%',

                  backgroundColor:
                    T.dangerSoft,

                  display:
                    'flex',

                  alignItems:
                    'center',

                  justifyContent:
                    'center',
                }}
              >
                <LogOut
                  size={20}
                  color={
                    T.danger
                  }
                  strokeWidth={
                    1.75
                  }
                />
              </div>

              <div>
                <p
                  style={{
                    fontSize:
                      '14px',

                    fontWeight:
                      600,

                    color:
                      T.navy,

                    marginBottom:
                      '6px',
                  }}
                >
                  Are you sure you want to log out?
                </p>

                <p
                  style={{
                    fontSize:
                      '12.5px',

                    color:
                      T.textFaint,

                    lineHeight:
                      1.55,
                  }}
                >
                  You'll need to sign in again to access {adminName}'s Portal.
                </p>
              </div>
            </div>

            {/* FOOTER */}

            <div
              className="flex items-center gap-md"
              style={{
                padding:
                  '16px 24px',

                borderTop:
                  `1px solid ${T.ivoryShade}`,
              }}
            >
              <button
                onClick={() =>
                  setLogoutConfirmOpen(
                    false
                  )
                }
                disabled={
                  isLoggingOut
                }
                className="flex-1"
                style={{
                  fontSize:
                    '13px',

                  fontWeight:
                    500,

                  color:
                    T.navy,

                  backgroundColor:
                    '#fff',

                  border:
                    `1px solid ${T.ivoryShade}`,

                  borderRadius:
                    '10px',

                  padding:
                    '11px 18px',

                  cursor:
                    'pointer',
                }}
              >
                Cancel
              </button>

              <button
                onClick={
                  confirmLogout
                }
                disabled={
                  isLoggingOut
                }
                className="flex-1 flex items-center justify-center gap-2"
                style={{
                  fontSize:
                    '13px',

                  fontWeight:
                    600,

                  color:
                    '#fff',

                  backgroundColor:
                    T.danger,

                  border:
                    'none',

                  borderRadius:
                    '10px',

                  padding:
                    '11px 18px',

                  cursor:
                    'pointer',

                  opacity:
                    isLoggingOut
                      ? 0.7
                      : 1,
                }}
              >
                {isLoggingOut
                  ? 'Logging out...'
                  : 'Log Out'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}