import { db } from '../firebase';
import { 
  collection, doc, getDocs, getDoc, addDoc, updateDoc, 
  query, where, orderBy, serverTimestamp, Timestamp 
} from 'firebase/firestore';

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

  // Get approved notes (for marketplace)
  async getApprovedNotes(): Promise<NoteDocument[]> {
    const notesRef = collection(db, NOTES_COLLECTION);
    const q = query(notesRef, where('status', '==', 'approved'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as NoteDocument));
  },

  // Get pending notes (for admin dashboard)
  async getPendingNotes(): Promise<NoteDocument[]> {
    const notesRef = collection(db, NOTES_COLLECTION);
    const q = query(notesRef, where('status', '==', 'pending'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as NoteDocument));
  },

  // Get a single note by ID
  async getNoteById(id: string): Promise<NoteDocument | null> {
    const docRef = doc(db, NOTES_COLLECTION, id);
    const snapshot = await getDoc(docRef);
    if (snapshot.exists()) {
      return { id: snapshot.id, ...snapshot.data() } as NoteDocument;
    }
    return null;
  },

  // Update note status (for admin approval/rejection)
  async updateNoteStatus(id: string, status: 'approved' | 'rejected') {
    const docRef = doc(db, NOTES_COLLECTION, id);
    await updateDoc(docRef, { status });
  },

  // Record a purchase
  async recordPurchase(userId: string, noteData: NoteDocument) {
    if (!noteData.id) return;
    
    const purchasesRef = collection(db, PURCHASES_COLLECTION);
    await addDoc(purchasesRef, {
      userId,
      noteId: noteData.id,
      noteData,
      purchasedAt: serverTimestamp()
    });

    // Increment purchase count on note
    const noteRef = doc(db, NOTES_COLLECTION, noteData.id);
    await updateDoc(noteRef, {
      purchases: (noteData.purchases || 0) + 1
    });
  },

  // Get user purchases (for My Library)
  async getUserPurchases(userId: string): Promise<NoteDocument[]> {
    const purchasesRef = collection(db, PURCHASES_COLLECTION);
    const q = query(purchasesRef, where('userId', '==', userId), orderBy('purchasedAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data().noteData as NoteDocument);
  },

  // Get trending notes (for Home page)
  async getTrendingNotes(limitCount: number = 4): Promise<NoteDocument[]> {
    const notesRef = collection(db, NOTES_COLLECTION);
    // In a real app we'd use 'limit' but we need to import it. Let's just sort and slice for simplicity.
    const q = query(notesRef, where('status', '==', 'approved'));
    const snapshot = await getDocs(q);
    const allNotes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as NoteDocument));
    return allNotes.sort((a, b) => (b.purchases || 0) - (a.purchases || 0)).slice(0, limitCount);
  }
};
