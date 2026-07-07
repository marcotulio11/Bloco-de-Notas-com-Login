import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import './TaskForm.css';

interface TaskFormProps {
  onTaskAdded: () => void;
}

export function TaskForm({ onTaskAdded }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !title) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('tasks')
        .insert([{ title, completed: false, user_id: user.id }]);

      if (error) throw error;

      setTitle('');
      onTaskAdded();
    } catch (err: any) {
      console.error('Erro ao adicionar tarefa:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Nova tarefa"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Adicionando...' : 'Adicionar Tarefa'}
      </button>
    </form>
  );
}
