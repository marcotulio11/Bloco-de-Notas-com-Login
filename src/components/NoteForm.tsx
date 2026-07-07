import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import './NoteForm.css';

interface NoteFormProps {
  onNoteAdded: () => void;
}

export function NoteForm({ onNoteAdded }: NoteFormProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('notes')
        .insert([{ title, content, user_id: user.id }]);

      if (error) throw error;

      setTitle('');
      setContent('');
      onNoteAdded();
    } catch (err: any) {
      console.error('Erro ao adicionar nota:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="note-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Título da nota"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        placeholder="Conteúdo da nota"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={4}
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Adicionando...' : 'Adicionar Nota'}
      </button>
    </form>
  );
}
