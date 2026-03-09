import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { fetchTasks, createTask, updateTaskStatus, optimisticReorder, reorderTasks, setFilters, clearFilters } from '../features/tasksSlice';
import { fetchBoards } from '../features/boardsSlice';
import { fetchProject } from '../features/projectsSlice';
import { HiPlus, HiSearch, HiCalendar } from 'react-icons/hi';
import toast from 'react-hot-toast';
import dayjs from 'dayjs';

const COLUMNS = [
    { id: 'backlog', label: 'Backlog', dotClass: 'backlog' },
    { id: 'todo', label: 'To Do', dotClass: 'todo' },
    { id: 'in_progress', label: 'In Progress', dotClass: 'in-progress' },
    { id: 'done', label: 'Done', dotClass: 'done' },
];

const BoardPage = () => {
    const { projectId, boardId } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { tasks, loading, filters } = useSelector((state) => state.tasks);
    const { boards } = useSelector((state) => state.boards);
    const { currentProject } = useSelector((state) => state.projects);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [createForm, setCreateForm] = useState({ title: '', description: '', priority: 'medium', status: 'backlog', dueDate: '' });

    const { user } = useSelector((state) => state.auth);

    const board = boards.find((b) => b._id === boardId);
    const isGlobalAdmin = user?.role === 'admin';
    const userRole = currentProject?.members?.find(
        (m) => (m.user?._id || m.user) === user?._id
    )?.role;

    const canManage = isGlobalAdmin || userRole === 'owner' || userRole === 'admin';
    const canInteract = canManage || userRole === 'member';

    useEffect(() => {
        dispatch(fetchTasks({ projectId, params: { board: boardId, limit: 100 } }));
        if (!boards.length) dispatch(fetchBoards(projectId));
        if (!currentProject) dispatch(fetchProject(projectId));
    }, [dispatch, projectId, boardId, boards.length, currentProject]);

    // Group tasks by status
    const columns = useMemo(() => {
        const grouped = { backlog: [], todo: [], in_progress: [], done: [] };
        const boardTasks = tasks.filter((t) => {
            // Apply filters
            if (filters.priority && t.priority !== filters.priority) return false;
            if (filters.assignee && t.assignee?._id !== filters.assignee) return false;
            if (filters.search) {
                const search = filters.search.toLowerCase();
                if (!t.title.toLowerCase().includes(search) && !t.description?.toLowerCase().includes(search)) {
                    return false;
                }
            }
            return true;
        });

        boardTasks
            .sort((a, b) => a.position - b.position)
            .forEach((task) => {
                if (grouped[task.status]) {
                    grouped[task.status].push(task);
                }
            });
        return grouped;
    }, [tasks, filters]);

    const handleDragEnd = async (result) => {
        if (!result.destination || !canInteract) return;

        const { draggableId, destination } = result;
        const newStatus = destination.droppableId;
        const newPosition = destination.index;

        // Optimistic update
        dispatch(optimisticReorder({ taskId: draggableId, newStatus, newPosition }));

        // Persist to server
        const updateResult = await dispatch(
            updateTaskStatus({ projectId, taskId: draggableId, status: newStatus, position: newPosition })
        );

        if (updateTaskStatus.rejected.match(updateResult)) {
            toast.error('Failed to update task');
            dispatch(fetchTasks({ projectId, params: { board: boardId, limit: 100 } }));
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        const result = await dispatch(
            createTask({ projectId, taskData: { ...createForm, board: boardId } })
        );
        if (createTask.fulfilled.match(result)) {
            toast.success('Task created!');
            setShowCreateModal(false);
            setCreateForm({ title: '', description: '', priority: 'medium', status: 'backlog', dueDate: '' });
        } else {
            toast.error(result.payload || 'Failed to create task');
        }
    };

    const getInitials = (name) => name ? name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) : '?';

    const getPriorityClass = (p) => `badge badge-${p}`;

    if (loading && !tasks.length) {
        return <div className="page-loader"><span className="spinner spinner-lg" /></div>;
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-1)' }}>
                        <button className="btn-ghost btn-sm" onClick={() => navigate(`/projects/${projectId}`)}>
                            ← Back
                        </button>
                    </div>
                    <h1 className="page-title">{board?.name || 'Board'}</h1>
                </div>
                {canManage && (
                    <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
                        <HiPlus /> Add Task
                    </button>
                )}
            </div>

            {/* Filters */}
            <div className="filters-bar">
                <div className="search-input-wrapper">
                    <HiSearch className="search-icon" />
                    <input
                        className="search-input"
                        placeholder="Search tasks..."
                        value={filters.search}
                        onChange={(e) => dispatch(setFilters({ search: e.target.value }))}
                    />
                </div>
                <select
                    className="filter-select"
                    value={filters.priority}
                    onChange={(e) => dispatch(setFilters({ priority: e.target.value }))}
                >
                    <option value="">All Priorities</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                </select>
                {(filters.search || filters.priority || filters.assignee) && (
                    <button className="btn btn-ghost btn-sm" onClick={() => dispatch(clearFilters())}>
                        Clear filters
                    </button>
                )}
            </div>

            {/* Kanban Board */}
            <DragDropContext onDragEnd={handleDragEnd}>
                <div className="kanban-board">
                    {COLUMNS.map((col) => (
                        <div key={col.id} className="kanban-column">
                            <div className="kanban-column-header">
                                <div className="kanban-column-title">
                                    <span className={`kanban-column-dot ${col.dotClass}`} />
                                    {col.label}
                                </div>
                                <span className="kanban-column-count">{columns[col.id]?.length || 0}</span>
                            </div>
                            <Droppable droppableId={col.id}>
                                {(provided, snapshot) => (
                                    <div
                                        ref={provided.innerRef}
                                        {...provided.droppableProps}
                                        className={`kanban-column-body ${snapshot.isDraggingOver ? 'drag-over' : ''}`}
                                    >
                                        {columns[col.id]?.map((task, index) => (
                                            <Draggable key={task._id} draggableId={task._id} index={index}>
                                                {(provided, snapshot) => (
                                                    <div
                                                        ref={provided.innerRef}
                                                        {...provided.draggableProps}
                                                        {...provided.dragHandleProps}
                                                        className={`task-card ${snapshot.isDragging ? 'dragging' : ''} ${!canInteract ? 'read-only' : ''}`}
                                                        isDragDisabled={!canInteract}
                                                        onClick={() => navigate(`/projects/${projectId}/tasks/${task._id}`)}
                                                    >
                                                        <div className="task-card-title">{task.title}</div>
                                                        <div className="task-card-footer">
                                                            <div className="task-card-tags">
                                                                <span className={getPriorityClass(task.priority)}>
                                                                    {task.priority}
                                                                </span>
                                                                {task.commentCount > 0 && (
                                                                    <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                                                                        💬 {task.commentCount}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                                                {task.dueDate && (
                                                                    <span className={`task-card-due ${dayjs(task.dueDate).isBefore(dayjs()) && task.status !== 'done' ? 'overdue' : ''}`}>
                                                                        <HiCalendar size={12} />
                                                                        {dayjs(task.dueDate).format('MMM D')}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </Draggable>
                                        ))}
                                        {provided.placeholder}
                                    </div>
                                )}
                            </Droppable>
                            {canManage && (
                                <button className="add-task-btn" onClick={() => { setCreateForm({ ...createForm, status: col.id }); setShowCreateModal(true); }}>
                                    <HiPlus /> Add task
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </DragDropContext>

            {/* Create Task Modal */}
            {showCreateModal && (
                <>
                    <div className="modal-backdrop" onClick={() => setShowCreateModal(false)} />
                    <div className="modal-container" onClick={() => setShowCreateModal(false)}>
                        <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
                            <div className="modal-header">
                                <h2 className="modal-title">Create Task</h2>
                                <button className="modal-close" onClick={() => setShowCreateModal(false)}>×</button>
                            </div>
                            <form onSubmit={handleCreateTask}>
                                <div className="modal-body">
                                    <div className="form-group">
                                        <label className="label">Title</label>
                                        <input
                                            className="input-field"
                                            placeholder="Task title"
                                            value={createForm.title}
                                            onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                                            required
                                            autoFocus
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="label">Description</label>
                                        <textarea
                                            className="input-field"
                                            placeholder="Task description (supports markdown)"
                                            value={createForm.description}
                                            onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                                            rows={3}
                                            style={{ resize: 'vertical' }}
                                        />
                                    </div>
                                    <div className="task-detail-row">
                                        <div className="task-detail-field">
                                            <label className="label">Priority</label>
                                            <select
                                                className="filter-select"
                                                style={{ width: '100%' }}
                                                value={createForm.priority}
                                                onChange={(e) => setCreateForm({ ...createForm, priority: e.target.value })}
                                            >
                                                <option value="low">Low</option>
                                                <option value="medium">Medium</option>
                                                <option value="high">High</option>
                                                <option value="urgent">Urgent</option>
                                            </select>
                                        </div>
                                        <div className="task-detail-field">
                                            <label className="label">Status</label>
                                            <select
                                                className="filter-select"
                                                style={{ width: '100%' }}
                                                value={createForm.status}
                                                onChange={(e) => setCreateForm({ ...createForm, status: e.target.value })}
                                            >
                                                <option value="backlog">Backlog</option>
                                                <option value="todo">To Do</option>
                                                <option value="in_progress">In Progress</option>
                                                <option value="done">Done</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label className="label">Due Date</label>
                                        <input
                                            type="date"
                                            className="input-field"
                                            value={createForm.dueDate}
                                            onChange={(e) => setCreateForm({ ...createForm, dueDate: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>Cancel</button>
                                    <button type="submit" className="btn btn-primary">Create Task</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default BoardPage;
