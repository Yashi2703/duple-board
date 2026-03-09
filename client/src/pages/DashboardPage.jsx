import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProjects, createProject } from '../features/projectsSlice';
import { HiPlus, HiFolder, HiUsers, HiViewBoards } from 'react-icons/hi';
import toast from 'react-hot-toast';
import dayjs from 'dayjs';

const DashboardPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { projects, loading } = useSelector((state) => state.projects);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ name: '', description: '' });
    const [creating, setCreating] = useState(false);

    useEffect(() => {
        dispatch(fetchProjects());
    }, [dispatch]);

    const getInitials = (name) => {
        if (!name) return '?';
        return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setCreating(true);
        const result = await dispatch(createProject(form));
        setCreating(false);
        if (createProject.fulfilled.match(result)) {
            toast.success('Project created!');
            setShowModal(false);
            setForm({ name: '', description: '' });
        } else {
            toast.error(result.payload || 'Failed to create project');
        }
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Dashboard</h1>
                    <p className="page-description">Manage your projects and teams</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    <HiPlus /> New Project
                </button>
            </div>

            {loading ? (
                <div className="page-loader"><span className="spinner spinner-lg" /></div>
            ) : projects.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">📁</div>
                    <h3 className="empty-state-title">No projects yet</h3>
                    <p className="empty-state-text">Create your first project to get started</p>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        <HiPlus /> Create Project
                    </button>
                </div>
            ) : (
                <div className="projects-grid">
                    {projects.map((project) => (
                        <div
                            key={project._id}
                            className="project-card"
                            onClick={() => navigate(`/projects/${project._id}`)}
                        >
                            <div className="project-card-header">
                                <h3 className="project-card-name truncate">{project.name}</h3>
                                {project.owner && (
                                    <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', marginTop: 'var(--space-1)' }}>
                                        By {project.owner.name || 'Unknown'}
                                    </div>
                                )}
                            </div>
                            {project.description && (
                                <p className="project-card-desc" style={{ marginTop: 'var(--space-2)' }}>{project.description}</p>
                            )}
                            <div className="project-card-meta">
                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <HiUsers style={{ opacity: 0.5 }} />
                                    {project.members?.length || 0} member{project.members?.length !== 1 ? 's' : ''}
                                </span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <HiViewBoards style={{ opacity: 0.5 }} />
                                    {project.boards || 0} board{project.boards !== 1 ? 's' : ''}
                                </span>
                                <span style={{ marginLeft: 'auto' }}>
                                    {dayjs(project.updatedAt).format('MMM D')}
                                </span>
                            </div>
                            <div className="project-card-members" style={{ marginTop: 'var(--space-3)' }}>
                                {project.members?.slice(0, 4).map((m) => (
                                    <div key={m.user?._id || m._id} className="avatar avatar-sm" title={m.user?.name}>
                                        {getInitials(m.user?.name)}
                                    </div>
                                ))}
                                {project.members?.length > 4 && (
                                    <div className="avatar avatar-sm" style={{ background: 'var(--color-bg-active)', color: 'var(--color-text-muted)' }}>
                                        +{project.members.length - 4}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Project Modal */}
            {showModal && (
                <>
                    <div className="modal-backdrop" onClick={() => setShowModal(false)} />
                    <div className="modal-container" onClick={() => setShowModal(false)}>
                        <div className="modal" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2 className="modal-title">Create New Project</h2>
                                <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
                            </div>
                            <form onSubmit={handleCreate}>
                                <div className="modal-body">
                                    <div className="form-group">
                                        <label className="label" htmlFor="project-name">Project Name</label>
                                        <input
                                            id="project-name"
                                            className="input-field"
                                            placeholder="Enter project name"
                                            value={form.name}
                                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                                            required
                                            minLength={2}
                                            autoFocus
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="label" htmlFor="project-desc">Description (optional)</label>
                                        <textarea
                                            id="project-desc"
                                            className="input-field"
                                            placeholder="Brief project description"
                                            value={form.description}
                                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                                            rows={3}
                                            style={{ resize: 'vertical' }}
                                        />
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary" disabled={creating}>
                                        {creating ? <span className="spinner" /> : 'Create Project'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default DashboardPage;
