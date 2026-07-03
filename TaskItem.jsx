const statusLabels = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  done: 'Done',
};

export default function TaskItem({ task, onEdit, onDelete, onStatusChange }) {
  const overdue =
    task.dueDate && task.status !== 'done' && new Date(task.dueDate) < new Date().setHours(0, 0, 0, 0);

  return (
    <div className={`task-card priority-${task.priority}`}>
      <div className="task-card-header">
        <h3>{task.title}</h3>
        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
      </div>

      {task.description && <p className="task-description">{task.description}</p>}

      <div className="task-meta">
        {task.dueDate && (
          <span className={overdue ? 'due-date overdue' : 'due-date'}>
            Due {new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}
      </div>

      <div className="task-card-footer">
        <select
          value={task.status}
          onChange={(e) => onStatusChange(task._id, e.target.value)}
          className={`status-select status-${task.status}`}
        >
          {Object.entries(statusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <div className="task-actions">
          <button className="btn btn-small" onClick={() => onEdit(task)}>
            Edit
          </button>
          <button className="btn btn-small btn-danger" onClick={() => onDelete(task._id)}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
