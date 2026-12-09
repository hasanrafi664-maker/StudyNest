import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import AdminLayout from './components/AdminLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Course from './pages/Course';
import NoteEditor from './pages/NoteEditor';
import AdminLogin from './pages/AdminLogin';
import AdminOverview from './pages/AdminOverview';
import AdminUsers from './pages/AdminUsers';
import AdminCourses from './pages/AdminCourses';
import AdminNotes from './pages/AdminNotes';

export default function App() {
  return <AuthProvider><BrowserRouter><Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/admin/login" element={<AdminLogin />} />
    <Route element={<ProtectedRoute />}><Route element={<Layout />}>
      <Route path="/" element={<Dashboard />} />
      <Route path="/courses/:courseId" element={<Course />} />
      <Route path="/notes/:noteId" element={<NoteEditor />} />
    </Route></Route>
    <Route element={<ProtectedRoute allowedRoles={['admin']} />}><Route element={<AdminLayout />}>
      <Route path="/admin" element={<AdminOverview />} />
      <Route path="/admin/users" element={<AdminUsers />} />
      <Route path="/admin/courses" element={<AdminCourses />} />
      <Route path="/admin/notes" element={<AdminNotes />} />
    </Route></Route>
    <Route path="*" element={<Login />} />
  </Routes></BrowserRouter></AuthProvider>;
}
