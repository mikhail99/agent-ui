import React, { useState } from 'react';
import { clsx } from 'clsx';
import type { Agent } from '../../types/agent';
import type { Task } from '../../hooks/useTasks';
import './TaskBoard.css';

export interface TaskBoardProps {
  agents: Agent[];
  tasks: Task[];
  onAssign?: (taskId: string, agentId: string) => void;
  layout?: 'kanban' | 'list' | 'timeline';
  className?: string;
  renderTask?: (task: Task) => React.ReactNode;
}

const DefaultTaskRenderer: React.FC<{ task: Task; agents?: Agent[] }> = ({ task, agents }) => {
  const agent = agents?.find(a => a.id === task.agentId);
  const createdDate = new Date(task.createdAt).toLocaleDateString();

  return (
    <div className="task-card">
      <div className="task-card__header">
        <span className={clsx('task-card__status-badge', `task-card__status-badge--${task.status}`)}>
          {task.status}
        </span>
        {task.payload.priority && (
          <span className={clsx('task-card__priority', `task-card__priority--${task.payload.priority}`)}>
            {task.payload.priority}
          </span>
        )}
      </div>
      
      <div className="task-card__content">
        <h4 className="task-card__id">Task {task.payload.taskId}</h4>
        {task.payload.data != null && (
          <p className="task-card__data">
            {typeof task.payload.data === 'string' ? task.payload.data : JSON.stringify(task.payload.data)}
          </p>
        )}
      </div>

      <div className="task-card__footer">
        <span className="task-card__date">{createdDate}</span>
        {agent && (
          <span className="task-card__agent">{agent.name}</span>
        )}
      </div>
    </div>
  );
};

const KanbanColumn: React.FC<{
  title: string;
  tasks: Task[];
  agents?: Agent[];
  onAssign?: (taskId: string, agentId: string) => void;
  renderTask?: (task: Task) => React.ReactNode;
}> = ({ title, tasks, agents, onAssign, renderTask }) => {
  const [draggedOver, setDraggedOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDraggedOver(true);
  };

  const handleDragLeave = () => {
    setDraggedOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDraggedOver(false);
    const data = e.dataTransfer.getData('application/json');
    try {
      const { taskId, agentId } = JSON.parse(data);
      if (onAssign && agentId) {
        onAssign(taskId, agentId);
      }
    } catch (error) {
      console.error('Failed to parse drag data:', error);
    }
  };

  return (
    <div 
      className={clsx('kanban-column', draggedOver && 'kanban-column--drag-over')}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="kanban-column__header">
        <h3 className="kanban-column__title">{title}</h3>
        <span className="kanban-column__count">{tasks.length}</span>
      </div>
      <div className="kanban-column__tasks">
        {tasks.map(task => (
          <div
            key={task.id}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('application/json', JSON.stringify({
                taskId: task.id,
                agentId: task.agentId,
              }));
            }}
          >
            {renderTask ? renderTask(task) : <DefaultTaskRenderer task={task} agents={agents} />}
          </div>
        ))}
        {tasks.length === 0 && (
          <div className="kanban-column__empty">No tasks</div>
        )}
      </div>
    </div>
  );
};

export const TaskBoard: React.FC<TaskBoardProps> = ({
  agents,
  tasks,
  onAssign,
  layout = 'kanban',
  className,
  renderTask,
}) => {
  if (layout === 'kanban') {
    const tasksByStatus: Record<Task['status'], Task[]> = {
      pending: [],
      assigned: [],
      'in-progress': [],
      completed: [],
      failed: [],
    };

    tasks.forEach(task => {
      tasksByStatus[task.status].push(task);
    });

    return (
      <div className={clsx('task-board', 'task-board--kanban', className)}>
        <KanbanColumn
          title="Pending"
          tasks={tasksByStatus.pending}
          agents={agents}
          onAssign={onAssign}
          renderTask={renderTask}
        />
        <KanbanColumn
          title="Assigned"
          tasks={tasksByStatus.assigned}
          agents={agents}
          onAssign={onAssign}
          renderTask={renderTask}
        />
        <KanbanColumn
          title="In Progress"
          tasks={tasksByStatus['in-progress']}
          agents={agents}
          onAssign={onAssign}
          renderTask={renderTask}
        />
        <KanbanColumn
          title="Completed"
          tasks={tasksByStatus.completed}
          agents={agents}
          onAssign={onAssign}
          renderTask={renderTask}
        />
        <KanbanColumn
          title="Failed"
          tasks={tasksByStatus.failed}
          agents={agents}
          onAssign={onAssign}
          renderTask={renderTask}
        />
      </div>
    );
  }

  if (layout === 'list') {
    return (
      <div className={clsx('task-board', 'task-board--list', className)}>
        <div className="task-list">
          {tasks.map(task => (
            <div key={task.id} className="task-list__item">
              {renderTask ? renderTask(task) : <DefaultTaskRenderer task={task} agents={agents} />}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Timeline layout
  const sortedTasks = [...tasks].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className={clsx('task-board', 'task-board--timeline', className)}>
      <div className="task-timeline">
        {sortedTasks.map((task, index) => (
          <div key={task.id} className="task-timeline__item">
            <div className="task-timeline__marker" />
            {index < sortedTasks.length - 1 && <div className="task-timeline__line" />}
            <div className="task-timeline__content">
              {renderTask ? renderTask(task) : <DefaultTaskRenderer task={task} agents={agents} />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

