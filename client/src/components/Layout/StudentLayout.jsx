import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, LogOut } from 'lucide-react';

const StudentLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name) => {
    return name ? name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U';
  };

  return (
    <div className="student-canvas min-h-screen">
      {/* Navbar */}
      <nav className="fixed top-0 z-30 w-full h-16 bg-indigo-900/80 text-white shadow-lg shadow-indigo-950/10 backdrop-blur-xl border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
          <div className="flex items-center justify-between h-full">
            <div className="flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-indigo-200" />
              <span className="text-xl font-bold hidden sm:block">LibraryMS</span>
            </div>

            <div className="flex space-x-1 sm:space-x-4">
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive ? 'bg-indigo-800 text-white' : 'text-indigo-100 hover:bg-indigo-600 hover:text-white'
                  }`
                }
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/books"
                className={({ isActive }) =>
                  `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive ? 'bg-indigo-800 text-white' : 'text-indigo-100 hover:bg-indigo-600 hover:text-white'
                  }`
                }
              >
                Books
              </NavLink>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden md:flex flex-col items-end mr-2">
                <span className="text-sm font-medium text-white">{user?.name}</span>
                <span className="text-xs bg-indigo-800 text-indigo-100 px-2 py-0.5 rounded uppercase">
                  {user?.role}
                </span>
              </div>
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-500 text-white font-bold">
                {getInitials(user?.name)}
              </div>
              <button
                onClick={handleLogout}
                className="p-2 text-indigo-200 hover:text-white hover:bg-indigo-600 rounded-full transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="max-w-7xl mx-auto pt-20 pb-8 px-4 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
};

export default StudentLayout;
