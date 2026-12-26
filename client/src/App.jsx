import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/Layout/AdminLayout';
import StudentLayout from './components/Layout/StudentLayout';

import Login from './pages/Login';
import Register from './pages/Register';

import AdminDashboard from './pages/admin/Dashboard';
import BooksPage from './pages/admin/Books';
import MembersPage from './pages/admin/Members';
import IssueBook from './pages/admin/IssueBook';
import ReturnBook from './pages/admin/ReturnBook';
import FinesPage from './pages/admin/Fines';
import ReportsPage from './pages/admin/Reports';

import StudentDashboard from './pages/student/Dashboard';
import Spinner from './components/ui/Spinner';

const App = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <Spinner fullPage />;
  }

  return (
    <Routes>
      {/* Root: smart redirect based on auth status */}
      <Route
        path="/"
        element={user ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />}
      />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Admin + Librarian routes */}
      <Route element={<ProtectedRoute allowedRoles={['admin', 'librarian']} />}>
        <Route element={<AdminLayout />}>
          <Route path="/issue" element={<IssueBook />} />
          <Route path="/return" element={<ReturnBook />} />
          <Route path="/fines" element={<FinesPage />} />
        </Route>
      </Route>

      {/* Admin-only routes */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route element={<AdminLayout />}>
          <Route path="/members" element={<MembersPage />} />
          <Route path="/reports" element={<ReportsPage />} />
        </Route>
      </Route>

      {/* Student routes — /dashboard and /books are shared paths;
          React Router matches routes top-to-bottom, and ProtectedRoute
          for student blocks admin/librarian users, so there is no conflict. */}
      <Route element={<ProtectedRoute allowedRoles={['admin', 'librarian', 'student']} />}>
        <Route element={user?.role === 'student' ? <StudentLayout /> : <AdminLayout />}>
          <Route
            path="/dashboard"
            element={user?.role === 'student' ? <StudentDashboard /> : <AdminDashboard />}
          />
          <Route path="/books" element={<BooksPage />} />
        </Route>
      </Route>
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
