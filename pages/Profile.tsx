
import React, { useState } from 'react';
import { useAuth } from '../App';
import { db, storage } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { User, Phone, MapPin, Camera, Save, Mail, CreditCard } from 'lucide-react';

const Profile: React.FC = () => {
  const { patientData, refreshPatientData } = useAuth();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: patientData?.name || '',
    phone: patientData?.phone || '',
    address: patientData?.address || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientData) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, 'patients', patientData.uid), formData);
      await refreshPatientData();
      alert("Profile updated successfully!");
    } catch (err) {
      alert("Error updating profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !patientData) return;
    
    setSaving(true);
    try {
      const storageRef = ref(storage, `profiles/${patientData.uid}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      await updateDoc(doc(db, 'patients', patientData.uid), { photoURL: url });
      await refreshPatientData();
    } catch (err) {
      alert("Error uploading image.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Profile Settings</h2>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {/* Profile Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-8 flex flex-col items-center">
          <div className="relative group">
            <div className="w-24 h-24 rounded-full border-4 border-white overflow-hidden bg-white shadow-lg">
              {patientData?.photoURL ? (
                <img src={patientData.photoURL} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-blue-600 bg-blue-50">
                  <User size={48} />
                </div>
              )}
            </div>
            <label className="absolute bottom-0 right-0 bg-white p-1.5 rounded-full shadow-md border border-slate-100 cursor-pointer hover:bg-slate-50 transition-colors">
              <Camera size={16} className="text-blue-600" />
              <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={saving} />
            </label>
          </div>
          <h3 className="text-white font-bold text-xl mt-4">{patientData?.name}</h3>
          <p className="text-blue-100 text-sm opacity-80">{patientData?.email}</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <User size={12} /> Full Name
              </label>
              <input 
                type="text" 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Phone size={12} /> Phone Number
              </label>
              <input 
                type="tel" 
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin size={12} /> Home Address
            </label>
            <input 
              type="text" 
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder="123 Dental Lane, Oral City"
            />
          </div>

          <div className="pt-4 flex gap-4">
            <button 
              type="submit" 
              disabled={saving}
              className="flex-1 bg-blue-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Save size={20} />
              {saving ? 'Saving Changes...' : 'Save Settings'}
            </button>
          </div>
        </form>

        <div className="px-8 pb-8">
          <div className="border-t border-slate-100 pt-6">
             <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-3 text-slate-500">
                  <CreditCard size={18} />
                  <span>ID Number</span>
                </div>
                <span className="font-semibold text-slate-700">{patientData?.idNumber}</span>
             </div>
             <div className="flex items-center justify-between text-sm mt-3">
                <div className="flex items-center gap-3 text-slate-500">
                  <Mail size={18} />
                  <span>Primary Email</span>
                </div>
                <span className="font-semibold text-slate-700">{patientData?.email}</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
