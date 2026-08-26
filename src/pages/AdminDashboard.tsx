import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Users, FileCheck, CircleDollarSign, 
  Search, Bell, FileText, CheckCircle, XCircle, ChevronRight, UploadCloud 
} from 'lucide-react';
import { dbService, NoteDocument } from '../services/db';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'pending' | 'users' | 'revenue'>('overview');
  const [pendingNotes, setPendingNotes] = useState<NoteDocument[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchPendingNotes = async () => {
    setLoading(true);
    try {
      const notes = await dbService.getPendingNotes();
      setPendingNotes(notes);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'pending' || activeTab === 'overview') {
      fetchPendingNotes();
    }
  }, [activeTab]);

  const handleAction = async (noteId: string, action: 'approved' | 'rejected') => {
    try {
      await dbService.updateNoteStatus(noteId, action);
      // Remove from list locally
      setPendingNotes(prev => prev.filter(n => n.id !== noteId));
      alert(`Note ${action} successfully!`);
    } catch (err) {
      console.error(err);
      alert('Failed to update note status');
    }
  };

  return (
    <div className="flex h-screen bg-zinc-50 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-zinc-200 flex flex-col h-full z-10 hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-zinc-200">
          <span className="text-2xl font-serif font-black tracking-tight text-zinc-900">NoteVault</span>
          <span className="ml-2 text-[10px] font-bold tracking-widest uppercase bg-zinc-900 text-white px-2 py-0.5 rounded-full">Admin</span>
        </div>
        
        <nav className="flex-1 py-6 px-4 space-y-1">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'overview' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'}`}
          >
            <LayoutDashboard className="h-5 w-5" /> Overview
          </button>
          <button 
            onClick={() => setActiveTab('pending')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'pending' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'}`}
          >
            <UploadCloud className="h-5 w-5" /> Pending Uploads
            {pendingNotes.length > 0 && <span className="ml-auto bg-emerald-500 text-white text-[10px] px-2 py-0.5 rounded-full">{pendingNotes.length}</span>}
          </button>
          <button 
            onClick={() => setActiveTab('users')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'users' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'}`}
          >
            <Users className="h-5 w-5" /> User Management
          </button>
          <button 
            onClick={() => setActiveTab('revenue')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'revenue' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'}`}
          >
            <CircleDollarSign className="h-5 w-5" /> Financials
          </button>
        </nav>
        
        <div className="p-4 border-t border-zinc-200">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 rounded-full bg-zinc-200 flex items-center justify-center text-zinc-600 font-bold">A</div>
            <div>
              <p className="text-sm font-bold text-zinc-900">Admin User</p>
              <p className="text-xs text-zinc-500">admin@notevault.app</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-zinc-200 flex items-center justify-between px-8 z-10 shrink-0">
          <div className="flex items-center text-zinc-500">
            <Search className="h-5 w-5 mr-3" />
            <input type="text" placeholder="Search users, notes, or orders..." className="bg-transparent border-none focus:outline-none text-sm w-64" />
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 text-zinc-400 hover:text-zinc-900 transition-colors relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500"></span>
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto p-8">
          
          {activeTab === 'overview' && (
            <div className="space-y-8 max-w-7xl mx-auto">
              <div>
                <h2 className="text-2xl font-bold text-zinc-900 mb-2">Dashboard Overview</h2>
                <p className="text-zinc-500">Here's what's happening in NoteVault today.</p>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: 'Total Revenue', value: '₹24,500', trend: '+12%', icon: CircleDollarSign },
                  { label: 'Total Users', value: '1,248', trend: '+5%', icon: Users },
                  { label: 'Published Notes', value: '342', trend: '+18', icon: FileText },
                  { label: 'Pending Reviews', value: pendingNotes.length.toString(), trend: 'Needs action', icon: FileCheck, alert: pendingNotes.length > 0 },
                ].map((stat, i) => (
                  <div key={i} className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-2 bg-zinc-50 rounded-lg text-zinc-900"><stat.icon className="h-5 w-5" /></div>
                      <span className={`text-xs font-bold ${stat.alert ? 'text-red-500' : 'text-emerald-500'}`}>{stat.trend}</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-zinc-500 mb-1">{stat.label}</p>
                      <h3 className="text-2xl font-black text-zinc-900">{stat.value}</h3>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Lists */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Transactions */}
                <div className="lg:col-span-2 bg-white border border-zinc-200 rounded-2xl shadow-sm">
                  <div className="px-6 py-5 border-b border-zinc-100 flex justify-between items-center">
                    <h3 className="font-bold text-zinc-900">Recent Transactions</h3>
                    <button className="text-sm text-zinc-500 hover:text-zinc-900 font-medium flex items-center">View All <ChevronRight className="h-4 w-4 ml-1" /></button>
                  </div>
                  <div className="divide-y divide-zinc-50">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="px-6 py-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 font-bold">₹</div>
                          <div>
                            <p className="text-sm font-bold text-zinc-900">Purchase: Complete Physics Note</p>
                            <p className="text-xs text-zinc-500">By user_49201 • 10 mins ago</p>
                          </div>
                        </div>
                        <span className="font-bold text-emerald-600">+₹49</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Approvals */}
                <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm">
                   <div className="px-6 py-5 border-b border-zinc-100">
                    <h3 className="font-bold text-zinc-900">Needs Review</h3>
                  </div>
                  <div className="divide-y divide-zinc-50">
                    {pendingNotes.slice(0, 3).map((note) => (
                      <div key={note.id} className="px-6 py-4">
                        <p className="text-sm font-bold text-zinc-900 truncate mb-1">{note.title}</p>
                        <p className="text-xs text-zinc-500 mb-3">Submitted by {note.authorName}</p>
                        <div className="flex gap-2">
                          <button onClick={() => setActiveTab('pending')} className="flex-1 bg-zinc-900 text-white text-xs font-bold py-2 rounded-lg hover:bg-zinc-800 transition">Review</button>
                        </div>
                      </div>
                    ))}
                    {pendingNotes.length === 0 && (
                      <div className="p-6 text-center text-sm text-zinc-500">No pending reviews.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'pending' && (
            <div className="max-w-7xl mx-auto space-y-6">
              <h2 className="text-2xl font-bold text-zinc-900 mb-2">Pending Uploads</h2>
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-zinc-50 text-zinc-500 font-medium border-b border-zinc-200">
                    <tr>
                      <th className="px-6 py-4">Document Title</th>
                      <th className="px-6 py-4">User</th>
                      <th className="px-6 py-4">Type</th>
                      <th className="px-6 py-4">Suggested Price</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {pendingNotes.map((doc) => (
                      <tr key={doc.id} className="hover:bg-zinc-50 transition-colors">
                        <td className="px-6 py-4 font-bold text-zinc-900">{doc.title}</td>
                        <td className="px-6 py-4 text-zinc-600">{doc.authorName}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${doc.price === 0 ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                            {doc.price === 0 ? 'Donate' : 'Sell'}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-medium text-zinc-600">{doc.price === 0 ? 'Free' : `₹${doc.price}`}</td>
                        <td className="px-6 py-4 flex justify-end gap-2">
                          <button onClick={() => doc.id && handleAction(doc.id, 'approved')} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition" title="Approve"><CheckCircle className="h-5 w-5" /></button>
                          <button onClick={() => doc.id && handleAction(doc.id, 'rejected')} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition" title="Reject"><XCircle className="h-5 w-5" /></button>
                        </td>
                      </tr>
                    ))}
                    {pendingNotes.length === 0 && !loading && (
                      <tr>
                        <td colSpan={5} className="px-6 py-8 text-center text-zinc-500">No pending uploads at this time.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {(activeTab === 'users' || activeTab === 'revenue') && (
            <div className="max-w-7xl mx-auto flex items-center justify-center h-[60vh] border-2 border-dashed border-zinc-200 rounded-3xl">
              <div className="text-center">
                <div className="w-16 h-16 bg-zinc-100 text-zinc-400 rounded-full flex items-center justify-center mx-auto mb-4">
                  <LayoutDashboard className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold text-zinc-900 mb-2">Module in Development</h3>
                <p className="text-zinc-500 max-w-sm">This section of the advanced dashboard is currently being hooked up to the backend analytics engine.</p>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
