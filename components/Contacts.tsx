
import React, { useState } from 'react';
import { EmergencyContact } from '../types';

interface ContactsProps {
  contacts: EmergencyContact[];
  setContacts: React.Dispatch<React.SetStateAction<EmergencyContact[]>>;
}

const Contacts: React.FC<ContactsProps> = ({ contacts, setContacts }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', phone: '', relation: 'Friend' });

  const handleAdd = () => {
    if (!newContact.name || !newContact.phone) return;
    const contact: EmergencyContact = {
      id: Date.now().toString(),
      ...newContact
    };
    setContacts(prev => [...prev, contact]);
    setNewContact({ name: '', phone: '', relation: 'Friend' });
    setShowAdd(false);
  };

  const removeContact = (id: string) => {
    setContacts(contacts.filter(c => c.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800 dark:text-slate-100 transition-colors duration-300">Trusted Network</h2>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg hover:bg-indigo-700 transition-colors"
        >
          <i className={`fas ${showAdd ? 'fa-times' : 'fa-plus'}`}></i> {showAdd ? 'Cancel' : 'Add Contact'}
        </button>
      </div>

      {showAdd && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xl border-2 border-indigo-100 dark:border-indigo-900/30 animate-slide-up space-y-4 transition-colors duration-300">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-indigo-400 dark:text-indigo-500 uppercase tracking-widest ml-1">Contact Name</label>
            <input 
              placeholder="e.g. Mom" 
              className="w-full p-4 bg-white dark:bg-slate-800 border-2 border-gray-300 dark:border-slate-700 rounded-xl text-base text-black dark:text-white font-black placeholder-gray-500 dark:placeholder-slate-500 focus:border-indigo-700 dark:focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-900/20 outline-none transition-all"
              value={newContact.name}
              onChange={e => setNewContact({...newContact, name: e.target.value})}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-indigo-400 dark:text-indigo-500 uppercase tracking-widest ml-1">Phone Number</label>
            <input 
              placeholder="e.g. +1 234 567 890" 
              className="w-full p-4 bg-white dark:bg-slate-800 border-2 border-gray-300 dark:border-slate-700 rounded-xl text-base text-black dark:text-white font-black placeholder-gray-500 dark:placeholder-slate-500 focus:border-indigo-700 dark:focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-900/20 outline-none transition-all"
              value={newContact.phone}
              onChange={e => setNewContact({...newContact, phone: e.target.value})}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-indigo-400 dark:text-indigo-500 uppercase tracking-widest ml-1">Relation</label>
            <select 
              className="w-full p-4 bg-white dark:bg-slate-800 border-2 border-gray-300 dark:border-slate-700 rounded-xl text-base text-black dark:text-white font-black focus:border-indigo-700 dark:focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-900/20 outline-none transition-all appearance-none"
              value={newContact.relation}
              onChange={e => setNewContact({...newContact, relation: e.target.value})}
            >
              <option>Friend</option>
              <option>Family</option>
              <option>Spouse</option>
              <option>Colleague</option>
            </select>
          </div>
          <button 
            onClick={handleAdd}
            className="w-full bg-indigo-600 text-white font-black py-4 rounded-xl shadow-lg shadow-indigo-100 dark:shadow-indigo-900/10 hover:bg-indigo-700 active:scale-95 transition-all mt-2"
          >
            Save Trusted Contact
          </button>
        </div>
      )}

      <div className="space-y-4">
        {contacts.length === 0 && (
          <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-gray-200 dark:border-slate-800 transition-colors duration-300">
            <p className="text-gray-400 dark:text-slate-500 font-bold italic">No emergency contacts added yet.</p>
          </div>
        )}
        {contacts.map((contact) => (
          <div key={contact.id} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm flex justify-between items-center hover:border-indigo-200 dark:hover:border-indigo-800 transition-all duration-300">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-50 dark:bg-slate-800 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400 text-lg transition-colors duration-300">
                <i className="fas fa-user-shield"></i>
              </div>
              <div>
                <h3 className="font-bold text-black dark:text-slate-100 transition-colors duration-300">{contact.name}</h3>
                <p className="text-xs text-gray-600 dark:text-slate-400 font-bold tracking-tighter transition-colors duration-300">{contact.phone}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[9px] font-black uppercase tracking-widest text-indigo-500 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1 rounded transition-colors duration-300">
                {contact.relation}
              </span>
              <button 
                onClick={() => removeContact(contact.id)}
                className="text-gray-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 transition-colors p-2"
              >
                <i className="fas fa-trash-alt"></i>
              </button>
            </div>
          </div>
        ))}
      </div>
      
      <div className="bg-indigo-900 dark:bg-indigo-950 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden transition-colors duration-300">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <i className="fas fa-satellite text-6xl"></i>
        </div>
        <h3 className="font-bold mb-2 flex items-center gap-2">
          <i className="fas fa-broadcast-tower text-indigo-300"></i>
          Emergency Dispatch
        </h3>
        <p className="text-sm text-indigo-200 dark:text-indigo-300 font-medium leading-relaxed mb-4">
          Local authorities will be notified with your exact coordinates if SOS is triggered for more than 30 seconds.
        </p>
        <div className="flex gap-4">
          <div className="flex-1 bg-white/10 dark:bg-white/5 rounded-xl p-3 border border-white/10 text-center">
            <div className="text-[10px] font-bold text-indigo-300 uppercase mb-1">Police</div>
            <div className="font-black text-white">911</div>
          </div>
          <div className="flex-1 bg-white/10 dark:bg-white/5 rounded-xl p-3 border border-white/10 text-center">
            <div className="text-[10px] font-bold text-indigo-300 uppercase mb-1">Medical</div>
            <div className="font-black text-white">911</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contacts;
