import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Search, User } from 'lucide-react';

export default function Navbar() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm mb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-sm">
              <BookOpen size={20} />
            </div>
            <span className="font-outfit font-bold text-xl tracking-tight text-slate-800">
              SkillConnect
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <Link 
              to="/dashboard" 
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 ${isActive('/dashboard') ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'}`}
            >
              <User size={18} />
              <span>Dashboard</span>
            </Link>
            <Link 
              to="/find-tutor" 
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 ${isActive('/find-tutor') ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'}`}
            >
              <Search size={18} />
              <span>Find Tutor</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
