
import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { db } from '../firebase';
import { collection, query, where, orderBy, getDocs, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { Appointment, Service } from '../types';
import { Calendar as CalendarIcon, Clock, User, CheckCircle2, XCircle, Plus, Info } from 'lucide-react';

const Appointments: React.FC = () => {
  const { user, patientData } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [booking, setBooking] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    serviceId: '',
    date: '',
    time: '09:00',
    reason: ''
  });

  useEffect(() => {
    if (!user) return;
    
    const fetchData = async () => {
      try {
        const qApts = query(
          collection(db, 'Appointments'),
          where('patientId', '==', user.uid),
          orderBy('date', 'desc')
        );
        const aptsSnap = await getDocs(qApts);
        setAppointments(aptsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Appointment)));

        const qServ = query(collection(db, 'Services'), where('active', '==', true));
        const servSnap = await getDocs(qServ);
        setServices(servSnap.docs.map(d => ({ id: d.id, ...d.data() } as Service)));
      } catch (err) {
        console.error("Fetch appointments error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !patientData) return;

    setBooking(true);
    try {
      const service = services.find(s => s.id === formData.serviceId);
      if (!service) return;

      const newApt = {
        patientId: user.uid,
        patientName: patientData.name,
        serviceId: service.id,
        serviceName: service.name,
        price: service.price,
        date: formData.date,
        startTime: formData.time,
        endTime: '', // Would normally calculate based on duration
        dentistId: 'default_dentist_id', // Would allow selection in real app
        dentistName: 'Dr. John Doe',
        status: 'Scheduled',
        reason: formData.reason,
        createdAt: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, 'Appointments'), newApt);
      setAppointments([{ id: docRef.id, ...newApt } as any, ...appointments]);
      setShowModal(false);
      setFormData({ serviceId: '', date: '', time: '09:00', reason: '' });
    } catch (err) {
      alert("Error booking appointment. Please try again.");
    } finally {
      setBooking(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
    try {
      await updateDoc(doc(db, 'Appointments', id), { status: 'Cancelled' });
      setAppointments(appointments.map(a => a.id === id ? { ...a, status: 'Cancelled' } : a));
    } catch (err) {
      alert("Error cancelling appointment.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">My Appointments</h2>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95"
        >
          <Plus size={20} />
          Book Appointment
        </button>
      </div>

      {loading ? (
        <div className="text-center py-20">Loading appointments...</div>
      ) : (
        <div className="space-y-4">
          {appointments.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-slate-300">
              <CalendarIcon size={48} className="mx-auto text-slate-300 mb-4" />
              <p className="text-slate-500 font-medium">No appointments found</p>
              <p className="text-sm text-slate-400">Schedule your first visit today!</p>
            </div>
          ) : (
            appointments.map((apt) => (
              <div key={apt.id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl ${
                    apt.status === 'Scheduled' ? 'bg-blue-50 text-blue-600' : 
                    apt.status === 'Completed' ? 'bg-green-50 text-green-600' : 
                    'bg-slate-50 text-slate-400'
                  }`}>
                    <CalendarIcon size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">{apt.serviceName}</h4>
                    <p className="text-slate-500 text-sm flex items-center gap-1">
                      <User size={14} /> Dr. {apt.dentistName}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-xs font-semibold">
                      <span className="flex items-center gap-1 text-slate-600">
                        <CalendarIcon size={12} /> {new Date(apt.date).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1 text-slate-600">
                        <Clock size={12} /> {apt.startTime}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    apt.status === 'Scheduled' ? 'bg-blue-100 text-blue-700' : 
                    apt.status === 'Completed' ? 'bg-green-100 text-green-700' : 
                    'bg-red-100 text-red-700'
                  }`}>
                    {apt.status}
                  </span>
                  {apt.status === 'Scheduled' && (
                    <button 
                      onClick={() => handleCancel(apt.id)}
                      className="text-xs font-bold text-red-600 hover:text-red-700 px-3 py-1 rounded-lg hover:bg-red-50"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Booking Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-blue-600 p-6 text-white flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold">New Appointment</h3>
                <p className="text-blue-100 text-xs">Fill in details to book your visit</p>
              </div>
              <button onClick={() => setShowModal(false)} className="hover:bg-blue-500 p-2 rounded-lg">
                <XCircle size={24} />
              </button>
            </div>
            
            <form onSubmit={handleBook} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Service</label>
                <select 
                  required
                  value={formData.serviceId}
                  onChange={(e) => setFormData({...formData, serviceId: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a service</option>
                  {services.map(s => (
                    <option key={s.id} value={s.id}>{s.name} - ${s.price}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Date</label>
                  <input 
                    type="date" 
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Time</label>
                  <input 
                    type="time" 
                    required
                    value={formData.time}
                    onChange={(e) => setFormData({...formData, time: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Reason (Optional)</label>
                <textarea 
                  rows={3}
                  value={formData.reason}
                  onChange={(e) => setFormData({...formData, reason: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="Tell us about your concern..."
                />
              </div>

              <div className="bg-blue-50 p-4 rounded-xl flex gap-3 items-start">
                <Info size={18} className="text-blue-600 shrink-0 mt-0.5" />
                <p className="text-xs text-blue-800 leading-relaxed">
                  Your appointment will be confirmed automatically. You can cancel up to 24 hours before the visit without any charges.
                </p>
              </div>

              <button 
                type="submit" 
                disabled={booking}
                className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-100 hover:bg-blue-700 disabled:opacity-50 transition-all active:scale-95"
              >
                {booking ? 'Booking...' : 'Confirm Appointment'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointments;
