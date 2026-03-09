import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProject, inviteMember, removeMember } from '../features/projectsSlice';
import { fetchBoards, createBoard, deleteBoard } from '../features/boardsSlice';
import { HiPlus, HiTrash, HiUserAdd, HiViewBoards } from 'react-icons/hi';
import toast from 'react-hot-toast';

const ProjectPage = () => {
    const { projectId } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { currentProject, loading: projectLoading } = useSelector((state) => state.projects);
    const { boards, loading: boardsLoading } = useSelector((state) => state.boards);
    const { user } = useSelector((state) => state.auth);
    const [showBoardModal, setShowBoardModal] = useState(false);
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [boardName, setBoardName] = useState('');
    const [inviteForm, setInviteForm] = useState({ email: '', role: 'viewer' });

    useEffect(() => {
        dispatch(fetchProject(projectId));
        dispatch(fetchBoards(projectId));
    }, [dispatch, projectId]);

    const isGlobalAdmin = user?.role === 'admin';
    const userRole = currentProject?.members?.find(
        (m) => (m.user?._id || m.user) === user?._id
    )?.role;

    const canManage = isGlobalAdmin || userRole === 'owner' || userRole === 'admin';

    const handleCreateBoard = async (e) => {
        e.preventDefault();
        const result = await dispatch(createBoard({ projectId, boardData: { name: boardName } }));
        if (createBoard.fulfilled.match(result)) {
            toast.success('Board created!');
            setShowBoardModal(false);
            setBoardName('');
        } else {
            toast.error(result.payload || 'Failed to create board');
        }
    };

    const handleDeleteBoard = async (boardId) => {
        if (!window.confirm('Delete this board and all its tasks?')) return;
        const result = await dispatch(deleteBoard({ projectId, boardId }));
        if (deleteBoard.fulfilled.match(result)) {
            toast.success('Board deleted');
        }
    };

    const handleInvite = async (e) => {
        e.preventDefault();
        const result = await dispatch(inviteMember({ projectId, ...inviteForm }));
        if (inviteMember.fulfilled.match(result)) {
            toast.success('Member invited!');
            setShowInviteModal(false);
            setInviteForm({ email: '', role: 'viewer' });
        } else {
            toast.error(result.payload || 'Failed to invite');
        }
    };

    const handleRemoveMember = async (userId) => {
        if (!window.confirm('Remove this member?')) return;
        const result = await dispatch(removeMember({ projectId, userId }));
        if (removeMember.fulfilled.match(result)) {
            toast.success('Member removed');
        }
    };

    const getInitials = (name) => name ? name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) : '?';

    if (projectLoading || !currentProject) {
        return <div className="page-loader"><span className="spinner spinner-lg" /></div>;
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                        <h1 className="page-title">{currentProject.name}</h1>
                        {isGlobalAdmin && (
                            <span className="badge badge-admin" style={{ background: 'var(--color-primary)', color: 'white' }}>SYSTEM ADMIN</span>
                        )}
                    </div>
                    {currentProject.description && (
                        <p className="page-description">{currentProject.description}</p>
                    )}
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                    {canManage && (
                        <>
                            <button className="btn btn-secondary" onClick={() => setShowInviteModal(true)}>
                                <HiUserAdd /> Invite
                            </button>
                            <button className="btn btn-primary" onClick={() => setShowBoardModal(true)}>
                                <HiPlus /> New Board
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 'var(--space-6)' }}>
                {/* Boards */}
                <div>
                    <h2 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 'var(--font-weight-semibold)', marginBottom: 'var(--space-4)' }}>
                        Boards
                    </h2>
                    {boardsLoading ? (
                        <div className="page-loader"><span className="spinner" /></div>
                    ) : boards.length === 0 ? (
                        <div className="empty-state" style={{ padding: 'var(--space-10)' }}>
                            <div className="empty-state-icon">📋</div>
                            <h3 className="empty-state-title">No boards yet</h3>
                            <p className="empty-state-text">Create a board to start managing tasks</p>
                            {canManage && (
                                <button className="btn btn-primary" onClick={() => setShowBoardModal(true)}>
                                    <HiPlus /> Create Board
                                </button>
                            )}
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 'var(--space-4)' }}>
                            {boards.map((board) => (
                                <div key={board._id} className="card" style={{ cursor: 'pointer' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div
                                            style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}
                                            onClick={() => navigate(`/projects/${projectId}/boards/${board._id}`)}
                                        >
                                            <HiViewBoards style={{ color: 'var(--color-accent)', fontSize: 'var(--font-size-xl)' }} />
                                            <div>
                                                <div style={{ fontWeight: 'var(--font-weight-semibold)' }}>{board.name}</div>
                                                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                                                    {board.taskCount || 0} tasks
                                                </div>
                                            </div>
                                        </div>
                                        {canManage && (
                                            <button
                                                className="btn-ghost btn-sm"
                                                onClick={(e) => { e.stopPropagation(); handleDeleteBoard(board._id); }}
                                                style={{ color: 'var(--color-text-muted)' }}
                                            >
                                                <HiTrash />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Members sidebar */}
                <div>
                    <h2 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 'var(--font-weight-semibold)', marginBottom: 'var(--space-4)' }}>
                        Members ({currentProject.members?.length || 0})
                    </h2>
                    <div className="members-list">
                        {currentProject.members?.map((m) => (
                            <div key={m.user?._id || m._id} className="member-item">
                                <div className="avatar">{getInitials(m.user?.name)}</div>
                                <div className="member-info">
                                    <div className="member-name">{m.user?.name}</div>
                                    <div className="member-email">{m.user?.email}</div>
                                </div>
                                <span className={`member-role ${m.role}`}>{m.role}</span>
                                {canManage && m.role !== 'owner' && m.user?._id !== user?._id && (
                                    <button
                                        className="btn-ghost btn-sm"
                                        onClick={() => handleRemoveMember(m.user?._id)}
                                        style={{ color: 'var(--color-text-muted)' }}
                                    >
                                        <HiTrash />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Create Board Modal */}
            {showBoardModal && (
                <>
                    <div className="modal-backdrop" onClick={() => setShowBoardModal(false)} />
                    <div className="modal-container" onClick={() => setShowBoardModal(false)}>
                        <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }}>
                            <div className="modal-header">
                                <h2 className="modal-title">Create Board</h2>
                                <button className="modal-close" onClick={() => setShowBoardModal(false)}>×</button>
                            </div>
                            <form onSubmit={handleCreateBoard}>
                                <div className="modal-body">
                                    <div className="form-group">
                                        <label className="label">Board Name</label>
                                        <input
                                            className="input-field"
                                            placeholder="e.g. Sprint 1"
                                            value={boardName}
                                            onChange={(e) => setBoardName(e.target.value)}
                                            required
                                            autoFocus
                                        />
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowBoardModal(false)}>Cancel</button>
                                    <button type="submit" className="btn btn-primary">Create</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </>
            )}

            {/* Invite Modal */}
            {showInviteModal && (
                <>
                    <div className="modal-backdrop" onClick={() => setShowInviteModal(false)} />
                    <div className="modal-container" onClick={() => setShowInviteModal(false)}>
                        <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }}>
                            <div className="modal-header">
                                <h2 className="modal-title">Invite Member</h2>
                                <button className="modal-close" onClick={() => setShowInviteModal(false)}>×</button>
                            </div>
                            <form onSubmit={handleInvite}>
                                <div className="modal-body">
                                    <div className="form-group">
                                        <label className="label">Email Address</label>
                                        <input
                                            type="email"
                                            className="input-field"
                                            placeholder="member@example.com"
                                            value={inviteForm.email}
                                            onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                                            required
                                            autoFocus
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="label">Role</label>
                                        <select
                                            className="filter-select"
                                            style={{ width: '100%' }}
                                            value={inviteForm.role}
                                            onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
                                        >
                                            <option value="viewer">Viewer (Read-only)</option>
                                            <option value="member">Member</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowInviteModal(false)}>Cancel</button>
                                    <button type="submit" className="btn btn-primary">Invite</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default ProjectPage;
