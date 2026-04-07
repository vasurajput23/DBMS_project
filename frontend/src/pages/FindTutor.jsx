import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, MapPin, Star, GraduationCap } from 'lucide-react';
import BookingModal from '../components/BookingModal';

export default function FindTutor() {
  const [tutors, setTutors] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedTutor, setSelectedTutor] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tutorsRes, catRes] = await Promise.all([
          axios.get('http://localhost:5000/api/tutors'),
          axios.get('http://localhost:5000/api/categories')
        ]);
        setTutors(tutorsRes.data);
        setCategories(catRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const openBooking = (tutor) => {
    setSelectedTutor(tutor);
    setBookingModalOpen(true);
  };

  const filteredTutors = tutors.filter(t => {
    const matchesSearch = t.Skill_Name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.Tutor_Name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory ? String(t.Category_ID) === String(selectedCategory) : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="animate-fade-in space-y-8 pb-12 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-8">
        <div className="max-w-xl">
          <h1 className="text-3xl font-extrabold font-outfit tracking-tight text-slate-800 mb-2">Find a Tutor</h1>
          <p className="text-slate-500 text-lg">Browse peers who can help you master new skills.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search skills or names..." 
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow text-slate-800 shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <select 
            className="sm:w-48 py-2.5 px-4 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 shadow-sm"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map(c => <option key={c.Category_ID} value={c.Category_ID}>{c.Category_Name}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredTutors.map(tutor => (
            <div key={tutor.Listing_ID} className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-slate-200 overflow-hidden flex flex-col">
              <div className="p-6 flex-1 flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold font-outfit text-2xl shadow-sm border border-indigo-100 mb-4">
                  {tutor.Tutor_Name.charAt(0)}
                </div>
                <h3 className="font-outfit font-bold text-lg tracking-tight text-slate-800">{tutor.Tutor_Name}</h3>
                <div className="flex items-center space-x-1 text-slate-500 text-sm mt-1 mb-4">
                  <Star size={14} className="text-amber-400 fill-amber-400" />
                  <span>4.8</span>
                  <span className="mx-1">•</span>
                  <span>{tutor.Experience_Years} yrs exp</span>
                </div>
                <div className="mt-auto block">
                  <span className="inline-block bg-indigo-50 text-indigo-700 font-medium px-3 py-1 rounded-lg text-sm mb-3">
                    {tutor.Skill_Name}
                  </span>
                  <p className="text-slate-800 font-bold text-xl tracking-tight">${tutor.Hourly_Rate}<span className="text-slate-500 text-sm font-normal">/hr</span></p>
                </div>
              </div>
              <div className="p-4 bg-slate-50 border-t border-slate-100">
                <button 
                  onClick={() => openBooking(tutor)}
                  className="w-full py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Book Session
                </button>
              </div>
            </div>
          ))}
          {filteredTutors.length === 0 && (
             <div className="col-span-full py-20 text-center text-slate-500 text-lg bg-white rounded-2xl border-dashed border-2 border-slate-200">
                 No tutors found matching your search.
             </div>
          )}
        </div>
      )}

      {bookingModalOpen && (
        <BookingModal 
          tutor={selectedTutor} 
          onClose={() => setBookingModalOpen(false)} 
        />
      )}
    </div>
  );
}
