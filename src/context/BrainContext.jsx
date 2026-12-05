import { createContext, useContext, useState, useMemo } from "react";
import { getNotes, saveNotes } from "../utils/storage";

const BrainContext = createContext();

export function BrainProvider({ children }) {
  const [notes, setNotes] = useState(getNotes());
  const [activeNote, setActiveNote] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const addNote = () => {
    const newNote = {
      id: Date.now().toString(),
      title: "",
      content: "",
      tags: [],
      links: [],
      favorite: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    // Functional updates: the editor's debounced autosave can fire from an older
    // render, and building from a stale `notes` array would drop newer notes.
    setNotes((prev) => {
      const updated = [newNote, ...prev];
      saveNotes(updated);
      return updated;
    });
    setActiveNote(newNote);
  };

  const updateNote = (id, changes) => {
    setNotes((prev) => {
      const updated = prev.map((n) =>
        n.id === id ? { ...n, ...changes, updatedAt: new Date().toISOString() } : n
      );
      saveNotes(updated);
      return updated;
    });
    setActiveNote((prev) => prev?.id === id ? { ...prev, ...changes, updatedAt: new Date().toISOString() } : prev);
  };

  const deleteNote = (id) => {
    setNotes((prev) => {
      const updated = prev.filter((n) => n.id !== id);
      saveNotes(updated);
      return updated;
    });
    setActiveNote((prev) => (prev?.id === id ? null : prev));
  };

  const toggleFavorite = (id) => {
    const note = notes.find(n => n.id === id);
    if (note) {
      updateNote(id, { favorite: !note.favorite });
    }
  };

  const filteredNotes = useMemo(() => {
    if (!searchQuery.trim()) return notes;
    const query = searchQuery.toLowerCase();
    return notes.filter(n => 
      (n.title && n.title.toLowerCase().includes(query)) || 
      (n.content && n.content.toLowerCase().includes(query)) ||
      (n.tags && n.tags.some(t => t.toLowerCase().includes(query)))
    );
  }, [notes, searchQuery]);

  return (
    <BrainContext.Provider value={{ 
      notes, 
      filteredNotes,
      activeNote, 
      searchQuery,
      setSearchQuery,
      setActiveNote, 
      addNote, 
      updateNote, 
      deleteNote,
      toggleFavorite
    }}>
      {children}
    </BrainContext.Provider>
  );
}

export const useBrain = () => useContext(BrainContext);