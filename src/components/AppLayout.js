import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { authService } from "../services/auth";

const navLinkClass = ({ isActive }) =>
  [
    "px-4 py-2 rounded-lg text-sm font-medium transition",
    isActive
      ? "bg-primary text-white"
      : "text-primary hover:bg-primary/10",
  ].join(" ");

export function AppLayout() {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const isAdmin = authService.isAdmin();

  const handleLogout = () => {
    authService.logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-20 border-b border-primary/20 bg-white/95 backdrop-blur shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary text-white font-heading font-bold text-lg">
              CI
            </div>
            <div className="leading-tight">
              <div className="text-sm font-heading font-semibold text-primary">
                Civic Issue Portal
              </div>
            </div>
          </div>

          <nav className="flex items-center gap-2">
            <NavLink to="/" className={navLinkClass} end>
              Home
            </NavLink>
            {user && (
              <>
                {!isAdmin && (
                  <NavLink to="/user" className={navLinkClass}>
                    Dashboard
                  </NavLink>
                )}
                {isAdmin && (
                  <NavLink to="/admin" className={navLinkClass}>
                    Admin
                  </NavLink>
                )}
              </>
            )}
            {user ? (
              <button
                onClick={handleLogout}
                className="ml-4 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
              >
                Logout
              </button>
            ) : (
              <div className="ml-4 flex items-center gap-2">
                <NavLink
                  to="/login"
                  className="rounded-lg border border-primary px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/10"
                >
                  Sign In
                </NavLink>
                <NavLink
                  to="/register"
                  className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-light"
                >
                  Sign Up
                </NavLink>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 flex-grow">
        <Outlet />
      </main>

    <footer className="border-t border-primary/20 bg-white mt-12">
    <div className="mx-auto max-w-7xl px-4 py-6 text-xs text-gray-600 text-center">
    © 2026 Civic Issue Portal. All rights reserved.
    </div>
    </footer>

    </div>
  );
}
