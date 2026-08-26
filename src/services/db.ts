import { db } from '../firebase';
import { 
  collection, doc, getDocs, getDoc, addDoc, updateDoc, 
  query, where, orderBy, serverTimestamp 
} from 'firebase/firestore';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Exam Ready' | 'Olympiad';
export type FileFormat = 'PDF' | 'Handwritten Scan' | 'Interactive Notes' | 'Formula Sheet' | 'Summary Sheet' | 'ePub';

export interface NoteDocument {
  id?: string;
  title: string;
  class: string;
  subject: string;
  price: number;
  description: string;
  coverImage: string;
  fileUrl?: string;
  status: 'pending' | 'approved' | 'rejected';
  authorId: string;
  authorName: string;
  rating: number;
  purchases: number;
  createdAt?: any;
  externalUrl?: string;
  difficulty?: DifficultyLevel;
  fileFormat?: FileFormat;
  pages?: number;
  academicLevel?: string;
  topicsCovered?: string[];
  language?: string;
}

const NOTES_COLLECTION = 'notes';
const PURCHASES_COLLECTION = 'purchases';

export interface PurchaseDocument {
  id?: string;
  userId: string;
  noteId: string;
  noteData: NoteDocument;
  purchasedAt: any;
}

export const dbService = {
  // Add a new note (from upload page)
  async addNote(noteData: Omit<NoteDocument, 'id' | 'createdAt' | 'rating' | 'purchases' | 'status'>) {
    const notesRef = collection(db, NOTES_COLLECTION);
    const newNote = {
      ...noteData,
      status: 'pending',
      rating: 0,
      purchases: 0,
      createdAt: serverTimestamp()
    };
    const docRef = await addDoc(notesRef, newNote);
    return docRef.id;
  },

  async createNote(noteData: Partial<NoteDocument>) {
    const notesRef = collection(db, NOTES_COLLECTION);
    const newNote = {
      status: 'approved',
      rating: 5.0,
      purchases: 1,
      createdAt: serverTimestamp(),
      ...noteData,
    };
    const docRef = await addDoc(notesRef, newNote);
    return docRef.id;
  },

  // Get approved notes (for marketplace)
  async getApprovedNotes(): Promise<NoteDocument[]> {
    try {
      const notesRef = collection(db, NOTES_COLLECTION);
      const q = query(notesRef, where('status', '==', 'approved'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as NoteDocument));
    } catch (err) {
      console.warn('Firestore offline or fallback:', err);
      return [];
    }
  },

  // Get pending notes (for admin dashboard)
  async getPendingNotes(): Promise<NoteDocument[]> {
    try {
      const notesRef = collection(db, NOTES_COLLECTION);
      const q = query(notesRef, where('status', '==', 'pending'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as NoteDocument));
    } catch (err) {
      console.warn('Firestore offline or fallback:', err);
      return [];
    }
  },

  // Get a single note by ID
  async getNoteById(id: string): Promise<NoteDocument | null> {
    try {
      const docRef = doc(db, NOTES_COLLECTION, id);
      const snapshot = await getDoc(docRef);
      if (snapshot.exists()) {
        return { id: snapshot.id, ...snapshot.data() } as NoteDocument;
      }
      return null;
    } catch (err) {
      console.warn('Firestore getDoc fallback:', err);
      return null;
    }
  },

  // Update note status (for admin approval/rejection)
  async updateNoteStatus(id: string, status: 'approved' | 'rejected') {
    try {
      const docRef = doc(db, NOTES_COLLECTION, id);
      await updateDoc(docRef, { status });
    } catch (err) {
      console.warn('Firestore updateNoteStatus fallback/offline:', err);
    }
  },

  // Update note details
  async updateNote(id: string, updates: Partial<NoteDocument>) {
    try {
      const docRef = doc(db, NOTES_COLLECTION, id);
      await updateDoc(docRef, { ...updates });
    } catch (err) {
      console.warn('Firestore updateNote error:', err);
    }
  },

  // Delete a note document
  async deleteNote(id: string) {
    try {
      const docRef = doc(db, NOTES_COLLECTION, id);
      const { deleteDoc } = await import('firebase/firestore');
      await deleteDoc(docRef);
    } catch (err) {
      console.warn('Firestore deleteNote error:', err);
    }
  },

  // Record a purchase
  async recordPurchase(userId: string, noteData: NoteDocument) {
    if (!noteData.id) return;
    try {
      const purchasesRef = collection(db, PURCHASES_COLLECTION);
      await addDoc(purchasesRef, {
        userId,
        noteId: noteData.id,
        noteData,
        purchasedAt: serverTimestamp()
      });

      // Increment purchase count on note if not mock
      if (!noteData.id.startsWith('oer-')) {
        const noteRef = doc(db, NOTES_COLLECTION, noteData.id);
        await updateDoc(noteRef, {
          purchases: (noteData.purchases || 0) + 1
        });
      }
    } catch (err) {
      console.warn('Firestore recordPurchase error:', err);
    }
  },

  // Get user purchases (for My Library)
  async getUserPurchases(userId: string): Promise<NoteDocument[]> {
    try {
      const purchasesRef = collection(db, PURCHASES_COLLECTION);
      const q = query(purchasesRef, where('userId', '==', userId), orderBy('purchasedAt', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => doc.data().noteData as NoteDocument);
    } catch (err) {
      console.warn('Firestore getUserPurchases error:', err);
      return [];
    }
  },

  // Get trending notes (for Home page)
  async getTrendingNotes(limitCount: number = 4): Promise<NoteDocument[]> {
    try {
      const notesRef = collection(db, NOTES_COLLECTION);
      const q = query(notesRef, where('status', '==', 'approved'));
      const snapshot = await getDocs(q);
      const allNotes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as NoteDocument));
      return allNotes.sort((a, b) => (b.purchases || 0) - (a.purchases || 0)).slice(0, limitCount);
    } catch (err) {
      console.warn('Firestore getTrendingNotes error:', err);
      return [];
    }
  }
};
