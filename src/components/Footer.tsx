export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 py-12">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-4 gap-8">
        <div><h4 className="font-bold text-white mb-4">NoteVault</h4><p className="text-sm">Your notes. Your next level.</p></div>
        <div><h4 className="font-bold text-white mb-4">Company</h4><ul className="space-y-2 text-sm"><li>About</li><li>Contact</li></ul></div>
        <div><h4 className="font-bold text-white mb-4">Legal</h4><ul className="space-y-2 text-sm"><li>Terms</li><li>Privacy</li></ul></div>
        <div><h4 className="font-bold text-white mb-4">Support</h4><ul className="space-y-2 text-sm"><li>Refund Policy</li></ul></div>
      </div>
    </footer>
  );
}
