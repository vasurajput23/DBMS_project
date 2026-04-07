import React, { useState } from 'react';
import axios from 'axios';
import { X, Calendar as CalendarIcon, Clock, MapPin, CheckCircle2 } from 'lucide-react';

export default function BookingModal({ tutor, onClose }) {
  const [step, setStep] = useState(1);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  
  const [availableVenues, setAvailableVenues] = useState([]);
  const [selectedVenue, setSelectedVenue] = useState('');
  const [loadingVenues, setLoadingVenues] = useState(false);
  const [bookingStatus, setBookingStatus] = useState(null);

  const LEARNER_ID = 2; // Hardcode Bob

  const fetchVenues = async () => {
    if (!date || !startTime || !endTime) return;
    setLoadingVenues(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/venues/available?date=${date}&start=${startTime}&end=${endTime}`);
      setAvailableVenues(res.data);
      setStep(2);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingVenues(false);
    }
  };

  const handleBooking = async () => {
    if (!selectedVenue) return;
    try {
      setBookingStatus('loading');
      await axios.post('http://localhost:5000/api/bookings', {
        learnerId: LEARNER_ID,
        listingId: tutor.Listing_ID,
        venueId: selectedVenue,
        sessionDate: date,
        startTime: startTime,
        endTime: endTime
      });
      setBookingStatus('success');
      setTimeout(() => {
        onClose();
        window.location.href = '/dashboard';
      }, 1500);
    } catch (err) {
      console.error(err);
      setBookingStatus('error');
    }
  };

  if (bookingStatus === 'success') {
     return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
           <div className="bg-white rounded-2xl shadow-xl p-10 flex flex-col items-center text-center max-w-sm w-full">
             <CheckCircle2 size={64} className="text-green-500 mb-4 animate-slide-up" />
             <h2 className="text-2xl font-bold font-outfit tracking-tight text-slate-800 mb-2">Booking Confirmed!</h2>
             <p className="text-slate-500">Redirecting to your dashboard...</p>
           </div>
        </div>
     );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
          <div>
            <h2 className="text-xl font-bold font-outfit tracking-tight text-slate-800">Book Session</h2>
            <p className="text-slate-500 text-sm mt-0.5">{tutor.Tutor_Name} • {tutor.Skill_Name}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-xl transition-colors text-slate-400 hover:text-slate-700">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto w-full">
          {step === 1 && (
            <div className="space-y-5 animate-slide-up">
              <div>
                <label className="block text-sm font-medium text-slate-800 mb-1.5 flex items-center">Select Date</label>
                <input 
                  type="date" 
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-slate-800"
                  value={date} onChange={e => setDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-800 mb-1.5 flex items-center">Start Time</label>
                  <input 
                    type="time" 
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-slate-800"
                    value={startTime} onChange={e => setStartTime(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-800 mb-1.5 flex items-center">End Time</label>
                  <input 
                    type="time" 
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-slate-800"
                    value={endTime} onChange={e => setEndTime(e.target.value)}
                  />
                </div>
              </div>
              <button 
                onClick={fetchVenues}
                disabled={Boolean(!date || !startTime || !endTime || loadingVenues)}
                className="w-full mt-4 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:text-slate-500 text-white rounded-xl font-medium shadow-sm transition-all disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                {loadingVenues ? 'Checking Availability...' : 'Find Available Venues'}
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5 animate-slide-up">
              <div className="bg-indigo-50 rounded-xl p-4 flex items-center justify-between border border-indigo-100">
                <div className="flex flex-col">
                  <span className="font-semibold text-indigo-900">{date}</span>
                  <span className="text-indigo-700 text-sm mt-0.5">{startTime} to {endTime}</span>
                </div>
                <button onClick={() => setStep(1)} className="text-sm font-medium text-indigo-600 hover:text-indigo-800 hover:underline px-2 py-1">Edit</button>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-800 mb-2">Select Venue</label>
                {availableVenues.length === 0 ? (
                  <div className="p-4 border border-red-200 bg-red-50 text-red-600 rounded-xl text-center text-sm">
                    No venues available for this time slot. Please try another time.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                    {availableVenues.map(v => (
                      <div key={v.Venue_ID} onClick={() => setSelectedVenue(v.Venue_ID)} className={`p-4 border rounded-xl cursor-pointer transition-all ${selectedVenue === v.Venue_ID ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-semibold text-slate-800">{v.Room_Number}</p>
                            <p className="text-sm text-slate-500 mt-0.5">{v.Building_Name} (Cap: {v.Capacity})</p>
                          </div>
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedVenue === v.Venue_ID ? 'border-indigo-600' : 'border-slate-300'}`}>
                             {selectedVenue === v.Venue_ID && <div className="w-2.5 h-2.5 rounded-full bg-indigo-600"></div>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {availableVenues.length > 0 && (
                <div className="pt-4 border-t border-slate-100 mt-4">
                  <div className="flex justify-between items-center mb-5">
                    <span className="text-slate-600 font-medium">Session Rate</span>
                    <span className="text-2xl font-bold font-outfit text-indigo-600 tracking-tight">${tutor.Hourly_Rate}</span>
                  </div>
                  <button 
                    onClick={handleBooking}
                    disabled={Boolean(!selectedVenue) || bookingStatus === 'loading'}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium shadow-sm transition-all disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed flex justify-center items-center focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    {bookingStatus === 'loading' ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    ) : null}
                    Confirm Booking
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
