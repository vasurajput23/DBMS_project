import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Clock, MapPin, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [bookings, setBookings] = useState({ asLearner: [], asTutor: [] });
  const [loading, setLoading] = useState(true);

  const USER_ID = 2; // Hardcode Bob for demo

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/bookings/user/${USER_ID}`);
        setBookings(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const getStatusBadge = (status) => {
    if (status === 'Confirmed') return <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">Confirmed</span>;
    if (status === 'Pending') return <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">Pending</span>;
    return <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-semibold">{status}</span>;
  };

  const renderBookingCard = (booking, type) => (
    <div key={booking.Booking_ID} className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 border border-slate-200 flex flex-col">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-outfit font-bold text-lg text-slate-800 tracking-tight">{booking.Skill_Name}</h3>
          <p className="text-slate-500 text-sm mt-1">
            {type === 'learner' ? `Tutor: ${booking.Tutor_Name}` : `Learner: ${booking.Learner_Name}`}
          </p>
        </div>
        {getStatusBadge(booking.Status)}
      </div>
      
      <div className="space-y-3 mt-auto pt-4 border-t border-slate-50">
        <div className="flex items-center text-slate-600 text-sm">
          <Calendar size={16} className="mr-3 text-slate-400" />
          <span>{booking.Session_Date}</span>
        </div>
        <div className="flex items-center text-slate-600 text-sm">
          <Clock size={16} className="mr-3 text-slate-400" />
          <span>{booking.Start_Time} - {booking.End_Time}</span>
        </div>
        <div className="flex items-center text-slate-600 text-sm">
          <MapPin size={16} className="mr-3 text-slate-400" />
          <span>{booking.Building_Name}, Rm {booking.Room_Number}</span>
        </div>
      </div>
    </div>
  );

  if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div></div>;

  return (
    <div className="space-y-10 animate-fade-in pb-12 max-w-5xl mx-auto">
      <div className="bg-indigo-600 p-8 sm:p-10 rounded-2xl shadow-md text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-outfit">Welcome back, Bob!</h1>
          <p className="text-indigo-100 mt-2 text-lg">Here is your learning schedule.</p>
        </div>
        <Link to="/find-tutor" className="bg-white text-indigo-600 px-6 py-3 rounded-xl font-semibold shadow-sm hover:shadow-md hover:bg-slate-50 transition-all flex items-center space-x-2 whitespace-nowrap">
          <Plus size={20} />
          <span>Book New Session</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-bold font-outfit text-slate-800 mb-4 tracking-tight">Your Learning Sessions</h2>
          {bookings.asLearner.length === 0 ? (
            <div className="bg-white p-8 text-center rounded-2xl text-slate-500 border border-slate-200 border-dashed">You have no upcoming learning sessions.</div>
          ) : (
            <div className="grid gap-4">
              {bookings.asLearner.map(b => renderBookingCard(b, 'learner'))}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-xl font-bold font-outfit text-slate-800 mb-4 tracking-tight">Your Tutoring Sessions</h2>
          {bookings.asTutor.length === 0 ? (
            <div className="bg-white p-8 text-center rounded-2xl text-slate-500 border border-slate-200 border-dashed">You have no upcoming tutoring sessions.</div>
          ) : (
            <div className="grid gap-4">
              {bookings.asTutor.map(b => renderBookingCard(b, 'tutor'))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
