const NOTES_KEY = "digital-brain-notes";

export const getNotes = () => {
  try {
    const data = localStorage.getItem(NOTES_KEY);
    const parsed = data ? JSON.parse(data) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Could not read saved notes, starting with an empty list:", err);
    return [];
  }
};

export const saveNotes = (notes) => {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch (err) {
    console.error("Could not save notes:", err);
  }
};