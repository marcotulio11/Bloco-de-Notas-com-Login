import { useState, useEffect } from 'react';
import type { Task } from '../types/task';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import './TasksList.css';

interface TasksListProps {
  refreshTrigger: number;
}

export function TasksList({ refreshTrigger }: TasksListProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchTasks = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTasks(data as Task[]);
    } catch (err: any) {
      console.error('Erro ao buscar tarefas:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = async (id: number, completed: boolean) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ completed: !completed })
        .eq('id', id);

      if (error) throw error;
      fetchTasks();
    } catch (err: any) {
      console.error('Erro ao atualizar tarefa:', err);
    }
  };

  const deleteTask = async (id: number) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchTasks();
    } catch (err: any) {
      console.error('Erro ao deletar tarefa:', err);
    }
  };

  useEffect(() => {
    fetchTasks();

    const channel = supabase
      .channel('tasks_channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => {
        fetchTasks();
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [user, refreshTrigger]);

  if (loading) {
    return <div className="loading">Carregando tarefas...</div>;
  }

  return (
    <div className="tasks-list">
      {tasks.length === 0 ? (
        <p className="empty-message">Nenhuma tarefa encontrada</p>
      ) : (
        tasks.map((task) => (
          <div key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
            <span className="task-title">{task.title || 'Sem título'}</span>
            <div className="task-actions">
              <button
                className="toggle-button"
                onClick={() => toggleTask(task.id, task.completed)}
              >
                {task.completed ? 'Desmarcar' : 'Concluir'}
              </button>
              <button
                className="delete-button"
                onClick={() => deleteTask(task.id)}
              >
                Excluir
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
