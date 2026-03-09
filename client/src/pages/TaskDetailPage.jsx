import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTask, updateTask, updateTaskStatus, assignTask, deleteTask } from '../features/tasksSlice';
import { fetchProject } from '../features/projectsSlice';
import axiosInstance from '../api/axiosInstance';
import { HiArrowLeft, HiTrash, HiPencil } from 'react-icons/hi';
import toast from 'react-hot-toast';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const STATUS_LABELS = { backlog: 'Backlog', todo: 'To Do', in_progress: 'In Progress', done: 'Done' };
const PRIORITY_LABELS = { low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent' };

const TaskDetailPage = () => {
    const { projectId, taskId } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { currentTask: task } = useSelector((state) => state.tasks);
    const { currentProject } = useSelector((state) => state.projects);
    const { user } = useSelector((state) => state.auth);
    const [editing, setEditing] = useState(false);
    const [editForm, setEditForm] = useState({});
    const [comments, setComments] = useState([]);
    const [commentText, setCommentText] = useState('');
    const [loadingComments, setLoadingComments] = useState(false);

    const isGlobalAdmin = user?.role === 'admin';
    const userRole = currentProject?.members?.find(
        (m) => (m.user?._id || m.user) === user?._id
    )?.role;

    const canManage = isGlobalAdmin || userRole === 'owner' || userRole === 'admin';
    const canInteract = canManage || userRole === 'member';
    const isOwner = userRole === 'owner';

    useEffect(() => {
        dispatch(fetchTask({ projectId, taskId }));
        if (!currentProject) dispatch(fetchProject(projectId));
        loadComments();
    }, [dispatch, projectId, taskId]);

    const loadComments = async () => {
        setLoadingComments(true);
        try {
            const { data } = await axiosInstance.get(`/projects/${projectId}/tasks/${taskId}/comments`);
            setComments(data.data || []);
        } catch {
            // Ignore
        }
        setLoadingComments(false);
    };

    const handleStartEdit = () => {
        setEditing(true);
        setEditForm({
            title: task.title,
            description: task.description || '',
            priority: task.priority,
        });
    };

    const handleUpdateTask = async (updates) => {
        const result = await dispatch(updateTask({ projectId, taskId, updates }));
        if (updateTask.fulfilled.match(result)) {
            toast.success('Task updated');
        } else {
            toast.error(result.payload || 'Failed to update task');
        }
    };

    const handleSaveEdit = async () => {
        await handleUpdateTask(editForm);
        setEditing(false);
    };

    const handleStatusChange = async (status) => {
        const result = await dispatch(updateTaskStatus({ projectId, taskId, status }));
        if (updateTaskStatus.fulfilled.match(result)) {
            toast.success('Status updated');
        }
    };

    const handleAssign = async (assigneeId) => {
        const result = await dispatch(assignTask({ projectId, taskId, assignee: assigneeId || null }));
        if (assignTask.fulfilled.match(result)) {
            toast.success(assigneeId ? 'Task assigned' : 'Task unassigned');
        }
    };

    const handleDelete = async () => {
        if (!window.confirm('Delete this task?')) return;
        const result = await dispatch(deleteTask({ projectId, taskId }));
        if (deleteTask.fulfilled.match(result)) {
            toast.success('Task deleted');
            navigate(-1);
        }
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!commentText.trim()) return;
        try {
            await axiosInstance.post(`/projects/${projectId}/tasks/${taskId}/comments`, { content: commentText });
            setCommentText('');
            loadComments();
            toast.success('Comment added');
        } catch {
            toast.error('Failed to add comment');
        }
    };

    const getInitials = (name) => name ? name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) : '?';

    if (!task) {
        return <div className="page-loader"><span className="spinner spinner-lg" /></div>;
    }

    return (
        <div style={{ maxWidth: '800px' }}>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 'var(--space-4)' }}>
                <HiArrowLeft /> Back
            </button>

            <div className="card animate-slide-up">
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-4)' }}>
                    {editing ? (
                        <input
                            className="input-field"
                            value={editForm.title}
                            onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                            style={{ fontSize: 'var(--font-size-xl)', fontWeight: 'var(--font-weight-bold)' }}
                        />
                    ) : (
                        <h1 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 'var(--font-weight-bold)' }}>{task.title}</h1>
                    )}
                    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                        {editing ? (
                            <>
                                <button className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>Cancel</button>
                                <button className="btn btn-primary btn-sm" onClick={handleSaveEdit}>Save</button>
                            </>
                        ) : (
                            <>
                                {canManage && (
                                    <>
                                        <button className="btn btn-ghost btn-sm" onClick={handleStartEdit}><HiPencil /></button>
                                        <button className="btn btn-ghost btn-sm" onClick={handleDelete} style={{ color: 'var(--color-error)' }}><HiTrash /></button>
                                    </>
                                )}
                            </>
                        )}
                    </div>
                </div>

                {/* Meta row */}
                <div className="task-detail-row" style={{ marginBottom: 'var(--space-6)' }}>
                    <div className="task-detail-field">
                        <div className="task-detail-label">Status</div>
                        {canInteract ? (
                            <select
                                className="badge badge-done"
                                style={{ border: 'none', cursor: 'pointer', background: 'var(--color-bg-tertiary)' }}
                                value={task.status}
                                onChange={(e) => handleStatusChange(e.target.value)}
                            >
                                {Object.entries(STATUS_LABELS).map(([val, label]) => (
                                    <option key={val} value={val}>{label}</option>
                                ))}
                            </select>
                        ) : (
                            <span className={`badge badge-${task.status}`}>
                                {STATUS_LABELS[task.status]}
                            </span>
                        )}
                    </div>

                    <div className="task-detail-field">
                        <div className="task-detail-label">Priority</div>
                        {canManage ? (
                            <select
                                className="badge badge-warning"
                                style={{ border: 'none', cursor: 'pointer', background: 'var(--color-bg-tertiary)' }}
                                value={task.priority}
                                onChange={(e) => handleUpdateTask({ priority: e.target.value })}
                            >
                                {Object.entries(PRIORITY_LABELS).map(([val, label]) => (
                                    <option key={val} value={val}>{label}</option>
                                ))}
                            </select>
                        ) : (
                            <span className={`badge badge-${task.priority}`}>
                                {PRIORITY_LABELS[task.priority]}
                            </span>
                        )}
                    </div>


                    {canManage ? (
                        <input
                            type="date"
                            className="input-field"
                            style={{ padding: '0 var(--space-2)', fontSize: 'var(--font-size-xs)', height: '24px' }}
                            value={task.dueDate ? dayjs(task.dueDate).format('YYYY-MM-DD') : ''}
                            onChange={(e) => handleUpdateTask({ dueDate: e.target.value })}
                        />
                    ) : (
                        <div style={{ fontSize: 'var(--font-size-sm)', color: task.dueDate ? 'var(--color-text-primary)' : 'var(--color-text-muted)' }}>
                            {task.dueDate ? dayjs(task.dueDate).format('MMM D, YYYY') : 'No due date'}
                        </div>
                    )}
                </div>

                {/* Description */}
                <div className="task-detail-section">
                    <div className="task-detail-label">Description</div>
                    {editing ? (
                        <textarea
                            className="input-field"
                            value={editForm.description}
                            onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                            rows={4}
                            style={{ resize: 'vertical' }}
                        />
                    ) : (
                        <div style={{ fontSize: 'var(--font-size-sm)', color: task.description ? 'var(--color-text-secondary)' : 'var(--color-text-muted)', lineHeight: 'var(--line-height-relaxed)' }}>
                            {task.description || 'No description'}
                        </div>
                    )}
                </div>

                {/* Created by */}
                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-6)' }}>
                    Created by {task.createdBy?.name} • {dayjs(task.createdAt).fromNow()}
                </div>

                {/* Comments */}
                <div className="task-detail-section">
                    <div className="task-detail-label">Comments ({comments.length})</div>

                    {userRole ? (
                        <div className="comment-form-card">
                            <form onSubmit={handleAddComment}>
                                <textarea
                                    className="input-field"
                                    placeholder="Add a comment..."
                                    value={commentText} // Changed from commentContent to commentText
                                    onChange={(e) => setCommentText(e.target.value)} // Changed from setCommentContent to setCommentText
                                    rows={3}
                                    style={{ marginBottom: 'var(--space-3)', resize: 'vertical' }}
                                />
                                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    <button type="submit" className="btn btn-primary" disabled={!commentText.trim()}>
                                        Post Comment
                                    </button>
                                </div>
                            </form>
                        </div>
                    ) : (
                        <div className="card" style={{ textAlign: 'center', padding: 'var(--space-4)', color: 'var(--color-text-muted)' }}>
                            You don't have permission to add comments in this project.
                        </div>
                    )}

                    <div className="comment-list" style={{ marginTop: 'var(--space-4)' }}>
                        {loadingComments ? (
                            <div className="page-loader" style={{ minHeight: '60px' }}><span className="spinner" /></div>
                        ) : comments.length === 0 ? (
                            <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)', textAlign: 'center', padding: 'var(--space-4)' }}>
                                No comments yet
                            </div>
                        ) : (
                            comments.map((comment) => (
                                <div key={comment._id} className="comment-item">
                                    <div className="avatar avatar-sm">{getInitials(comment.author?.name)}</div>
                                    <div className="comment-content">
                                        <span className="comment-author">{comment.author?.name}</span>
                                        <span className="comment-time">{dayjs(comment.createdAt).fromNow()}</span>
                                        <p className="comment-text">{comment.content}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Activity Log */}
                {task.activityLog && task.activityLog.length > 0 && (
                    <div className="task-detail-section">
                        <div className="task-detail-label">Activity ({task.activityLog.length})</div>
                        <div className="activity-list">
                            {[...task.activityLog].reverse().slice(0, 10).map((log, idx) => (
                                <div key={idx} className="activity-item">
                                    <span className="activity-dot" />
                                    <div>
                                        <span>{log.performedBy?.name || 'Someone'} </span>
                                        <span style={{ color: 'var(--color-text-primary)' }}>
                                            {log.action === 'created' && 'created this task'}
                                            {log.action === 'updated' && 'updated this task'}
                                            {log.action === 'status_changed' && `changed status from ${log.details?.from} → ${log.details?.to}`}
                                            {log.action === 'assigned' && 'assigned this task'}
                                            {log.action === 'unassigned' && 'unassigned this task'}
                                            {log.action === 'comment_added' && 'added a comment'}
                                            {log.action === 'priority_changed' && 'changed priority'}
                                        </span>
                                        <span className="activity-time" style={{ display: 'block' }}>
                                            {dayjs(log.timestamp).fromNow()}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TaskDetailPage;
