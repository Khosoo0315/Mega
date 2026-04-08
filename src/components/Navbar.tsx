import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Menu, X, Users, ChevronDown, LogOut, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import AuthModal from '@/components/AuthModal';
import mgaLogo from '@/assets/mga-logo.jpg';

const navItems = [
  { label: 'Home', path: '/' },
  { label: 'Rent Server', path: '/rent' },
  { label: 'Servers', path: '/servers' },
  { label: 'Leaders', path: '/vip' },
  { label: 'Skins', path: '/skins' },
  { label: 'Store', path: '/pricing' },
  { label: 'Bans', path: '/bans' },
  { label: 'Others', path: '/mutes', children: [
    { label: 'Muted Players', path: '/mutes' },
    { label: 'My Billing', path: '/billing' },
    { label: 'Admin Panel', path: '/admin' },
  ]},
];

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [othersOpen, setOthersOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();
  const { user, signOut, loading } = useAuth();

  return (
    <>
      <nav className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-xl">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <img src={mgaLogo} alt="Mega Gaming Arena" className="h-10 w-10 rounded-lg object-cover" />
            <span className="font-display font-bold text-xl hidden sm:block">
              <span className="text-gradient">MGA</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1">
            {navItems.map(item => (
              item.children ? (
                <div key={item.label} className="relative">
                  <button
                    onClick={() => setOthersOpen(!othersOpen)}
                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-1 ${
                      item.children.some(c => c.path === location.pathname) ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {item.label} <ChevronDown className="h-3 w-3" />
                  </button>
                  {othersOpen && (
                    <div className="absolute top-full mt-1 right-0 card-glossy p-2 min-w-[160px] shadow-xl">
                      {item.children.map(child => (
                        <Link
                          key={child.path}
                          to={child.path}
                          onClick={() => setOthersOpen(false)}
                          className="block px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    location.pathname === item.path ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {item.label}
                </Link>
              )
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="hidden md:flex items-center gap-2 bg-muted rounded-lg px-3 py-1.5">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search player..."
                className="bg-transparent text-sm outline-none w-32 placeholder:text-muted-foreground"
              />
            </div>

            {/* Online counter */}
            <div className="hidden sm:flex items-center gap-1.5 text-sm text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-success animate-pulse-glow" />
              <Users className="h-3.5 w-3.5" />
              <span className="font-medium text-foreground">--</span>
            </div>

            {/* Auth */}
            {!loading && (
              user ? (
                <div className="relative">
                  <button onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted hover:bg-border transition-colors">
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt="" className="h-6 w-6 rounded-full object-cover" />
                    ) : (
                      <User className="h-4 w-4 text-primary" />
                    )}
                    <span className="text-sm font-medium text-foreground hidden sm:block">{user.username || 'Player'}</span>
                    {user.isAdmin && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/20 text-primary font-bold hidden sm:inline">ADMIN</span>
                    )}
                  </button>
                  {userMenuOpen && (
                    <div className="absolute top-full mt-1 right-0 card-glossy p-2 min-w-[180px] shadow-xl">
                      {user.steamId && (
                        <div className="px-3 py-1.5 text-[10px] text-muted-foreground border-b border-border mb-1">
                          Steam ID: <span className="text-foreground font-mono">{user.steamId}</span>
                        </div>
                      )}
                      <div className="px-3 py-2 text-xs text-muted-foreground border-b border-border mb-1">
                        Balance: <span className="text-foreground font-medium">{user.balance.toLocaleString()}₮</span>
                      </div>
                      <Link to="/profile" onClick={() => setUserMenuOpen(false)}
                        className="block px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors">
                        My Profile
                      </Link>
                      {user.isAdmin && (
                        <Link to="/admin" onClick={() => setUserMenuOpen(false)}
                          className="block px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors text-primary">
                          Admin Panel
                        </Link>
                      )}
                      <button onClick={() => { signOut(); setUserMenuOpen(false); }}
                        className="w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors text-destructive flex items-center gap-2">
                        <LogOut className="h-3.5 w-3.5" /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button onClick={() => setAuthOpen(true)}
                  className="gradient-primary text-primary-foreground px-4 py-1.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity">
                  Sign In
                </button>
              )
            )}

            {/* Mobile toggle */}
            <button className="lg:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-border bg-background p-4 space-y-1">
            {navItems.map(item =>
              item.children ? (
                item.children.map(child => (
                  <Link key={child.path} to={child.path} onClick={() => setMobileOpen(false)}
                    className="block px-3 py-2 text-sm rounded-lg hover:bg-muted">
                    {child.label}
                  </Link>
                ))
              ) : (
                <Link key={item.path} to={item.path} onClick={() => setMobileOpen(false)}
                  className={`block px-3 py-2 text-sm rounded-lg ${location.pathname === item.path ? 'text-primary bg-muted' : 'hover:bg-muted'}`}>
                  {item.label}
                </Link>
              )
            )}
          </div>
        )}
      </nav>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
};

export default Navbar;
