
import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { db } from '../firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { Document } from '../types';
import { FileText, Download, FileType, Search } from 'lucide-react';

const Documents: React.FC = () => {
  const { user } = useAuth();
  const [docs, setDocs] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!user) return;
    const fetchDocs = async () => {
      try {
        const q = query(
          collection(db, 'Documents'),
          where('patientId', '==', user.uid),
          orderBy('uploadedAt', 'desc')
        );
        const snap = await getDocs(q);
        setDocs(snap.docs.map(d => ({ id: d.id, ...d.data() } as Document)));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDocs();
  }, [user]);

  const filteredDocs = docs.filter(d => 
    d.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-800">My Documents</h2>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder="Search documents..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-sm"
          />
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-blue-800 text-sm flex gap-3">
        <div className="bg-blue-100 p-2 rounded-lg text-blue-600 h-fit">
          <FileType size={18} />
        </div>
        <div>
          <p className="font-bold">Clinic Files Only</p>
          <p className="opacity-80">This section provides read-only access to files uploaded by the clinic staff, such as X-rays, prescriptions, and lab results.</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20">Loading your documents...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredDocs.length === 0 ? (
            <div className="col-span-full bg-white p-20 text-center rounded-2xl border border-dashed border-slate-200">
              <FileText size={48} className="mx-auto text-slate-200 mb-4" />
              <p className="text-slate-400 font-medium italic">No documents found matching your search.</p>
            </div>
          ) : (
            filteredDocs.map((doc) => (
              <div key={doc.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between group hover:border-blue-200 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                    <FileText size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm truncate max-w-[150px] sm:max-w-xs">{doc.fileName}</h4>
                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                      {doc.type} • {new Date(doc.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <a 
                  href={doc.fileURL} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                  title="Download File"
                >
                  <Download size={20} />
                </a>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Documents;
