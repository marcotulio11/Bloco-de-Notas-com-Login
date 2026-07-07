import { useState } from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { Login } from './components/Login';
import { NoteForm } from './components/NoteForm';
import { NotesList } from './components/NotesList';
import { TaskForm } from './components/TaskForm';
import { TasksList } from './components/TasksList';
import './App.css';

function AppContent() {
  const [activeTab, setActiveTab] = useState<'notes' | 'tasks'>('notes');
  const [notesRefresh, setNotesRefresh] = useState(0);
  const [tasksRefresh, setTasksRefresh] = useState(0);
  const { user, loading, signOut } = useAuth();

  if (loading) {
    return (
      <div className="app-loading">
        <p>Carregando...</p>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="app-container">
      <div className="app-header">
        <h1>Bloco de Notas</h1>
        <button className="logout-button" onClick={signOut}>
          Sair
        </button>
      </div>

      <div className="tabs">
        <button
          className={`tab-button ${activeTab === 'notes' ? 'active' : ''}`}
          onClick={() => setActiveTab('notes')}
        >
          Notas
        </button>
        <button
          className={`tab-button ${activeTab === 'tasks' ? 'active' : ''}`}
          onClick={() => setActiveTab('tasks')}
        >
          Tarefas
        </button>
      </div>

      <div className="content">
        {activeTab === 'notes' && (
          <>
            <NoteForm onNoteAdded={() => setNotesRefresh(n => n + 1)} />
            <NotesList refreshTrigger={notesRefresh} />
          </>
        )}
        {activeTab === 'tasks' && (
          <>
            <TaskForm onTaskAdded={() => setTasksRefresh(n => n + 1)} />
            <TasksList refreshTrigger={tasksRefresh} />
          </>
        )}
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
