
import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { db } from '../firebase';
import { collection, query, where, getDocs, addDoc, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import { Appointment, Payment } from '../types';
import { CreditCard, CheckCircle2, AlertCircle, Receipt, Clock } from 'lucide-react';

const Billing: React.FC = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<Appointment[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState<string | null>(null);

  const fetchBilling = async () => {
    if (!user) return;
    try {
      // Get all completed appointments
      const qApts = query(
        collection(db, 'Appointments'),
        where('patientId', '==', user.uid),
        where('status', '==', 'Completed')
      );
      const aptsSnap = await getDocs(qApts);
      const apts = aptsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Appointment));
      setItems(apts);

      // Get all payments
      const qPays = query(
        collection(db, 'Payments'),
        where('patientId', '==', user.uid)
      );
      const paysSnap = await getDocs(qPays);
      const pays = paysSnap.docs.map(d => ({ id: d.id, ...d.data() } as Payment));
      setPayments(pays);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBilling();
  }, [user]);

  const handlePay = async (apt: Appointment) => {
    if (!user) return;
    setPaying(apt.id);
    try {
      const paymentData = {
        patientId: user.uid,
        appointmentId: apt.id,
        amount: apt.price,
        status: 'Paid',
        createdAt: new Date().toISOString(),
        paidAt: new Date().toISOString(),
        paymentMethod: 'Simulated'
      };

      await addDoc(collection(db, 'Payments'), paymentData);
      
      // Refresh local state
      fetchBilling();
      alert(`Payment of $${apt.price} simulated successfully!`);
    } catch (err) {
      alert("Payment failed. Please try again.");
    } finally {
      setPaying(null);
    }
  };

  const getAptPaymentStatus = (aptId: string) => {
    const payment = payments.find(p => p.appointmentId === aptId && p.status === 'Paid');
    return payment ? 'Paid' : 'Pending';
  };

  const totalOwed = items.reduce((sum, item) => sum + item.price, 0);
  const totalPaid = payments.filter(p => p.status === 'Paid').reduce((sum, p) => sum + p.amount, 0);
  const balance = totalOwed - totalPaid;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Account Statement</h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Total Services</p>
            <p className="text-2xl font-bold text-slate-800">${totalOwed.toFixed(2)}</p>
          </div>
          <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">
            <Receipt size={24} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Amount to Pay</p>
            <p className="text-2xl font-bold text-red-600">${balance.toFixed(2)}</p>
          </div>
          <div className="bg-red-50 text-red-600 p-3 rounded-xl">
            <CreditCard size={24} />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20">Loading billing history...</div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Service</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic text-sm">No completed services found.</td>
                  </tr>
                ) : (
                  items.map((item) => {
                    const status = getAptPaymentStatus(item.id);
                    return (
                      <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                          {new Date(item.date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                          {item.serviceName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-800">
                          ${item.price.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {status === 'Paid' ? (
                            <span className="flex items-center gap-1 text-green-600 font-bold text-xs uppercase">
                              <CheckCircle2 size={14} /> Paid
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-amber-600 font-bold text-xs uppercase">
                              <Clock size={14} /> Pending
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          {status === 'Pending' ? (
                            <button 
                              onClick={() => handlePay(item)}
                              disabled={paying === item.id}
                              className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50"
                            >
                              {paying === item.id ? 'Processing...' : 'Pay Now'}
                            </button>
                          ) : (
                            <span className="text-slate-400 text-xs font-medium">Settled</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Payment Security Notice */}
      <div className="bg-slate-100 p-6 rounded-2xl flex items-start gap-4">
        <div className="bg-slate-200 p-3 rounded-xl text-slate-500">
          <AlertCircle size={24} />
        </div>
        <div>
          <h4 className="font-bold text-slate-700 mb-1 uppercase text-[10px] tracking-widest">Architecture Notice</h4>
          <p className="text-sm text-slate-600 leading-relaxed">
            This is a simulated payment gateway. Clicking "Pay Now" updates the status in our system. The architecture is prepared for future integration with secure processors like Stripe or PayPal.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Billing;
