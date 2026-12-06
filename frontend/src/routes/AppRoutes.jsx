// routes/AppRoutes.jsx
// All page URLs. Layers of protection:
//   1. Public pages     -> login, register, forgot/reset password
//   2. ProtectedRoute   -> must be logged in
//   3. RoleRoute        -> must have the right role (rules live in utils/roles.js)

import { Routes, Route, Navigate } from 'react-router-dom';

import DashboardLayout from '../components/layout/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';
import useAuth from '../hooks/useAuth';
import { ACCESS, ROLE_HOME } from '../utils/roles';

import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgetPassword from '../pages/auth/ForgetPassword';
import ResetPassword from '../pages/auth/ResetPassword';

import Settings from '../pages/settings/Settings';
import Profile from '../pages/settings/Profile';
import ChangePassword from '../pages/settings/ChangePassword';

import Attendance from '../pages/attendance/Attendance';
import AttendanceReport from '../pages/attendance/AttendanceReport';
import ExamResult from '../pages/exams/ExamResult';
import ResultEntry from '../pages/exams/ResultEntry';
import Classes from '../pages/classes/Classes';
import AddClass from '../pages/classes/AddClass';
import ClassDetails from '../pages/classes/ClassDetails';

// "/" sends each role to its own starting page
function HomeRedirect() {
    const { role } = useAuth();
    return <Navigate to={ROLE_HOME[role] || '/settings'} replace />;
}

function AppRoutes() {
    return (
        <Routes>
            {/* Public pages */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgetPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Everything below needs a logged-in user */}
            <Route element={<ProtectedRoute />}>
                <Route element={<DashboardLayout />}>
                    <Route path="/" element={<HomeRedirect />} />

                    {/* Attendance: admin + faculty mark it, everyone can view the report */}
                    <Route element={<RoleRoute allowedRoles={ACCESS.markAttendance} />}>
                        <Route path="/attendance" element={<Attendance />} />
                    </Route>
                    <Route element={<RoleRoute allowedRoles={ACCESS.viewAttendance} />}>
                        <Route path="/attendance/report" element={<AttendanceReport />} />
                    </Route>

                    {/* Marks: admin + faculty enter them, everyone can view results */}
                    <Route element={<RoleRoute allowedRoles={ACCESS.viewMarks} />}>
                        <Route path="/marks" element={<ExamResult />} />
                    </Route>
                    <Route element={<RoleRoute allowedRoles={ACCESS.enterMarks} />}>
                        <Route path="/marks/add" element={<ResultEntry />} />
                    </Route>

                    {/* Courses: everyone can view, only admin can add */}
                    <Route element={<RoleRoute allowedRoles={ACCESS.viewCourses} />}>
                        <Route path="/classes" element={<Classes />} />
                        <Route path="/classes/:id" element={<ClassDetails />} />
                    </Route>
                    <Route element={<RoleRoute allowedRoles={ACCESS.manageCourses} />}>
                        <Route path="/classes/add" element={<AddClass />} />
                    </Route>

                    {/* Add Prince's student routes here, wrapped like this:
            <Route element={<RoleRoute allowedRoles={ACCESS.viewStudents} />}>
                <Route path="/students" element={<Students />} />
                ...
              </Route> */}

                    {/* Account pages: every logged-in role */}
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/settings/profile" element={<Profile />} />
                    <Route path="/settings/change-password" element={<ChangePassword />} />

                    <Route path="*" element={<div className="p-6 text-sm text-slate-500">Page not found.</div>} />
                </Route>
            </Route>
        </Routes>
    );
}

export default AppRoutes;