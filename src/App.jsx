import React, { useState, useEffect } from 'react';
import { db, auth, provider } from './firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { collection, addDoc, query, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import './App.css';

export default function App() {
  const [user, setUser] = useState(null);
  const [notes, setNotes] = useState([]);
  const [newNoteTitle, setNewNoteTitle] = useState('');

  // Listen for login/logout
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Fetch notes in real-time from Firestore
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'notes'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notesData = [];
      snapshot.forEach((doc) => notesData.push({ ...doc.data(), id: doc.id }));
      setNotes(notesData);
    });
    return () => unsubscribe();
  }, [user]);

  const handleLogin = async () => {
    try { await signInWithPopup(auth, provider); } 
    catch (error) { console.error("Login failed", error); }
  };

  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (!newNoteTitle.trim()) return;
    await addDoc(collection(db, 'notes'), {
      title: newNoteTitle,
      assignee: user.displayName || user.email,
      dueDate: '',
      sections: [], // Array of { sectionTitle: string, content: string }
      createdBy: user.uid,
    });
    setNewNoteTitle('');
  };

  if (!user) {
    return (
      <div className="login-container">
        <h1>Welcome to DanNath Notes</h1>
        <p>A collaborative workspace.</p>
        <button onClick={handleLogin}>Log In with Google</button>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header>
        <h1>DanNath Notes</h1>
        <div className="user-info">
          <span>Logged in as {user.displayName}</span>
          <button onClick={() => signOut(auth)}>Log Out</button>
        </div>
      </header>

      <main>
        <form onSubmit={handleCreateNote} className="create-note-form">
          <input 
            type="text" 
            placeholder="New Note Title..." 
            value={newNoteTitle} 
            onChange={(e) => setNewNoteTitle(e.target.value)} 
          />
          <button type="submit">Create Note</button>
        </form>

        <div className="notes-grid">
          {notes.map(note => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      </main>
    </div>
  );
}

// Sub-component for individual notes
function NoteCard({ note }) {
  const noteRef = doc(db, 'notes', note.id);

  const updateField = async (field, value) => {
    await updateDoc(noteRef, { [field]: value });
  };

  const addSection = async () => {
    const newSections = [...note.sections, { sectionTitle: 'New Section', content: '' }];
    await updateDoc(noteRef, { sections: newSections });
  };

  const updateSection = async (index, field, value) => {
    const updatedSections = [...note.sections];
    updatedSections[index][field] = value;
    await updateDoc(noteRef, { sections: updatedSections });
  };

  const deleteNote = async () => {
    if(window.confirm("Delete this note?")) {
      await deleteDoc(noteRef);
    }
  };

  return (
    <div className="note-card">
      <div className="note-header">
        <h2>{note.title}</h2>
        <button className="delete-btn" onClick={deleteNote}>X</button>
      </div>

      <div className="note-meta">
        <label>
          Assign To: 
          <input 
            type="text" 
            value={note.assignee} 
            onChange={(e) => updateField('assignee', e.target.value)} 
            placeholder="Name or email"
          />
        </label>
        <label>
          Due Date: 
          <input 
            type="date" 
            value={note.dueDate} 
            onChange={(e) => updateField('dueDate', e.target.value)} 
          />
        </label>
      </div>

      <div className="note-sections">
        {note.sections && note.sections.map((section, index) => (
          <div key={index} className="section-block">
            <input 
              className="section-title"
              type="text" 
              value={section.sectionTitle} 
              onChange={(e) => updateSection(index, 'sectionTitle', e.target.value)} 
              placeholder="Section Title"
            />
            <textarea 
              value={section.content} 
              onChange={(e) => updateSection(index, 'content', e.target.value)} 
              placeholder="Start typing your notes here..."
              rows={4}
            />
          </div>
        ))}
      </div>
      <button className="add-section-btn" onClick={addSection}>+ Add Section</button>
    </div>
  );
}