import { useState, useEffect } from 'react';
import type { Note } from '../types/note';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import './NotesList.css';

interface NotesListProps {
  refreshTrigger: number;
}

export function NotesList({ refreshTrigger }: NotesListProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchNotes = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setNotes(data as Note[]);
    } catch (err: any) {
      console.error('Erro ao buscar notas:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteNote = async (id: number) => {
    try {
      const { error } = await supabase
        .from('notes')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchNotes();
    } catch (err: any) {
      console.error('Erro ao deletar nota:', err);
    }
  };

  useEffect(() => {
    fetchNotes();

    const channel = supabase
      .channel('notes_channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notes' }, () => {
        fetchNotes();
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [user, refreshTrigger]);

  if (loading) {
    return <div className="loading">Carregando notas...</div>;
  }

  return (
    <div className="notes-list">
      {notes.length === 0 ? (
        <p className="empty-message">Nenhuma nota encontrada</p>
      ) : (
        notes.map((note) => (
          <div key={note.id} className="note-item">
            <h3>{note.title || 'Sem título'}</h3>
            <p>{note.content || 'Sem conteúdo'}</p>
            <div className="note-actions">
              <button
                className="delete-button"
                onClick={() => deleteNote(note.id)}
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
