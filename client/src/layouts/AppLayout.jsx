import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../features/authSlice';
import { HiViewBoards, HiHome, HiLogout, HiMenu, HiX } from 'react-icons/hi';
import { RiProjectorLine } from 'react-icons/ri';

const AppLayout = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user } = useSelector((state) => state.auth);
    const { projects } = useSelector((state) => state.projects);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = () => {
        dispatch(logoutUser());
        navigate('/login');
    };

    const getInitials = (name) => {
        if (!name) return '?';
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <div className="app-layout">
            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="modal-backdrop"
                    style={{ zIndex: 'var(--z-sticky)' }}
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`app-sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-brand">
                    <div className="sidebar-brand-icon">
                        <HiViewBoards />
                    </div>
                    <h1>ProjectFlow</h1>
                </div>

                <nav className="sidebar-nav">
                    <div className="sidebar-section">
                        <div className="sidebar-section-title">Navigation</div>
                        <NavLink
                            to="/dashboard"
                            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <HiHome className="sidebar-link-icon" />
                            Dashboard
                        </NavLink>
                    </div>

                    {projects.length > 0 && (
                        <div className="sidebar-section">
                            <div className="sidebar-section-title">Projects</div>
                            {projects.slice(0, 10).map((project) => (
                                <NavLink
                                    key={project._id}
                                    to={`/projects/${project._id}`}
                                    className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                                    onClick={() => setSidebarOpen(false)}
                                >
                                    <RiProjectorLine className="sidebar-link-icon" />
                                    <span className="truncate">{project.name}</span>
                                </NavLink>
                            ))}
                        </div>
                    )}
                </nav>

                <div className="sidebar-footer">
                    <div className="sidebar-user">
                        <div className="avatar">{getInitials(user?.name)}</div>
                        <div className="sidebar-user-info">
                            <div className="sidebar-user-name truncate">{user?.name}</div>
                            <div className="sidebar-user-email truncate">{user?.email}</div>
                        </div>
                        <button className="btn-ghost" onClick={handleLogout} title="Logout">
                            <HiLogout style={{ fontSize: '1.1rem', color: 'var(--color-text-muted)' }} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main content */}
            <main className="app-main">
                <header className="app-header glass">
                    <button
                        className="btn-ghost"
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        style={{ display: 'none' }}
                        id="mobile-menu-btn"
                    >
                        {sidebarOpen ? <HiX size={20} /> : <HiMenu size={20} />}
                    </button>
                    <div />
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                        <div className="avatar avatar-sm">{getInitials(user?.name)}</div>
                        <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                            {user?.name}
                        </span>
                    </div>
                </header>

                <div className="app-content">
                    <Outlet />
                </div>
            </main>

            {/* Mobile menu button injection */}
            <style>{`
        @media (max-width: 768px) {
          #mobile-menu-btn { display: flex !important; }
        }
      `}</style>
        </div>
    );
};

export default AppLayout;
