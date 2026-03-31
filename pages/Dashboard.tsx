import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { db } from '../firebase';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { Appointment } from '../types';
import { Calendar, CreditCard, FileText, CheckCircle2, AlertCircle, ChevronRight, Clock, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const { patientData } = useAuth();
  const navigate = useNavigate();

  const [upcomingAppointment, setUpcomingAppointment] = useState<Appointment | null>(null);
  const [recentAppointments, setRecentAppointments] = useState<Appointment[]>([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  useEffect(() => {
    if (!patientData?.uid) return;

    const fetchData = async () => {
      try {
        // Upcoming Appointment
        const qUpcoming = query(
          collection(db, 'appointments'),
          where('patientId', '==', patientData.uid),
          where('status', '==', 'Scheduled'),
          orderBy('date', 'asc'),
          limit(1)
        );

        const upcomingSnap = await getDocs(qUpcoming);
        if (!upcomingSnap.empty) {
          setUpcomingAppointment({
            id: upcomingSnap.docs[0].id,
            ...upcomingSnap.docs[0].data()
          } as Appointment);
        }

        // Recent Appointments
        const qRecent = query(
          collection(db, 'appointments'),
          where('patientId', '==', patientData.uid),
          where('status', 'in', ['Completed', 'Cancelled']),
          orderBy('date', 'desc'),
          limit(3)
        );

        const recentSnap = await getDocs(qRecent);
        setRecentAppointments(
          recentSnap.docs.map(d => ({
            id: d.id,
            ...d.data()
          } as Appointment))
        );

        // Balance Calculation
        const qCompleted = query(
          collection(db, 'appointments'),
          where('patientId', '==', patientData.uid),
          where('status', '==', 'Completed')
        );

        const completedSnap = await getDocs(qCompleted);
        const totalOwed = completedSnap.docs.reduce(
          (sum, d) => sum + (d.data().price || 0),
          0
        );

        const qPaid = query(
          collection(db, 'payments'),
          where('patientId', '==', patientData.uid),
          where('status', '==', 'Paid')
        );

        const paidSnap = await getDocs(qPaid);
        const totalPaid = paidSnap.docs.reduce(
          (sum, d) => sum + (d.data().amount || 0),
          0
        );

        setBalance(totalOwed - totalPaid);
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [patientData]);

  if (loading)
    return (
      <div className="flex items-center justify-center h-full">
        Loading your dashboard...
      </div>
    );

  return (
    <div className="max-w-6xl mx-auto space-y-6">

      {/* Welcome Section */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 lg:p-8 text-white shadow-xl shadow-blue-200 flex justify-between items-start">
        <div>
          <h2 className="text-2xl lg:text-3xl font-bold mb-2">
            Hello, {patientData?.name?.split(' ')[0]} 👋
          </h2>
          <p className="text-blue-100 opacity-90">
            How are your teeth feeling today?
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-white/20 hover:bg-white/30 transition-colors px-4 py-2 rounded-xl text-sm font-semibold"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center">
            <CreditCard size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">
              Outstanding Balance
            </p>
            <p className="text-2xl font-bold text-slate-800">
              ${balance.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
            <Calendar size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Last Visit</p>
            <p className="text-xl font-bold text-slate-800">
              {patientData?.lastVisit || 'No recent visits'}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">
              Account Status
            </p>
            <p className="text-xl font-bold text-slate-800">
              {patientData?.status || 'Active'}
            </p>
          </div>
        </div>
      </div>

      {/* Rest of your UI remains EXACTLY the same */}
      {/* (Upcoming Appointment, Recent Visits, Notifications sections unchanged) */}

    </div>
  );
};

export default Dashboard;
