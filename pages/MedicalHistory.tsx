
import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { db } from '../firebase';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { Appointment } from '../types';
import { FileClock, User, ChevronDown, ChevronUp } from 'lucide-react';

const MedicalHistory: React.FC = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const fetchHistory = async () => {
      try {
        const q = query(
          collection(db, 'Appointments'),
          where('patientId', '==', user.uid),
          where('status', '==', 'Completed'),
          orderBy('date', 'desc')
        );
        const snap = await getDocs(q);
        setHistory(snap.docs.map(d => ({ id: d.id, ...d.data() } as Appointment)));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [user]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Medical History</h2>
      
      {loading ? (
        <div className="text-center py-20">Loading your history...</div>
      ) : (
        <div className="space-y-4">
          {history.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-2xl border border-slate-100">
              <p className="text-slate-500">No completed visits found in your history.</p>
            </div>
          ) : (
            history.map((visit) => (
              <div key={visit.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <button 
                  onClick={() => setExpandedId(expandedId === visit.id ? null : visit.id)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
                      <FileClock size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800">{visit.serviceName}</h4>
                      <p className="text-slate-500 text-sm">
                        {new Date(visit.date).toLocaleDateString('default', { dateStyle: 'long' })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="hidden sm:block text-right">
                      <p className="text-xs font-bold text-slate-400 uppercase">Dentist</p>
                      <p className="text-sm font-semibold text-slate-700">Dr. {visit.dentistName}</p>
                    </div>
                    {expandedId === visit.id ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
                  </div>
                </button>
                
                {expandedId === visit.id && (
                  <div className="px-6 pb-6 pt-2 border-t border-slate-50 animate-in slide-in-from-top-2 duration-200">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h5 className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">Visit Notes</h5>
                        <p className="text-slate-600 text-sm leading-relaxed bg-slate-50 p-4 rounded-xl min-h-[100px]">
                          {visit.notes || "No clinical notes provided for this visit."}
                        </p>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <h5 className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">Reason for Visit</h5>
                          <p className="text-sm text-slate-700 font-medium">{visit.reason || 'General check-up'}</p>
                        </div>
                        <div>
                          <h5 className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">Price</h5>
                          <p className="text-sm text-slate-700 font-medium">${visit.price.toFixed(2)}</p>
                        </div>
                        <div>
                          <h5 className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">Visit Time</h5>
                          <p className="text-sm text-slate-700 font-medium">{visit.startTime} - {visit.endTime || 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default MedicalHistory;
