// src/App.jsx
// Only routing. Each URL is connected to a page component.
// NOTE: First install -> npm install react-router-dom.
//
// CHANGED: the old nested layout routes (AdminLayout / FacultyLayout / StudentLayout / RoleLayout) are gone.
// Every page now wraps itself in the one role-aware <Layout> (components/layout/Layout.jsx),
// so this file only decides WHO may open WHICH url using <ProtectedRoute allowedRoles={[...]}>.

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastProvider } from "./context/ToastContext";
import Students from "./pages/students/Students";
import AddStudent from "./pages/students/AddStudent";
import EditStudent from "./pages/students/EditStudent";
import StudentProfile from "./pages/students/StudentProfile";
import StudentDashboard from "./pages/students/StudentDashboard";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgetPassword from "./pages/auth/ForgotPassword";
import ChangePassword from "./pages/settings/ChangePassword";
import useAuth from "./hooks/useAuth";
import { homeForRole } from "./utils/roleRoutes";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import AdminDashboard from "./pages/admin/AdminDashboard";
import FacultyList from "./pages/admin/FacultyList";
import AddFaculty from "./pages/admin/AddFaculty";
// CHANGED (NEW IMPORTS): edit faculty page and the profile page for admin / faculty
import EditFaculty from "./pages/admin/EditFaculty";
import Profile from "./pages/profile/Profile";
// CHANGED (NEW IMPORTS): Youvan's attendance, marks and courses pages
import Attendance from "./pages/attendance/Attendance";
import AttendanceReport from "./pages/attendance/AttendanceReport";
import ExamResults from "./pages/exams/ExamResults";
import ResultEntry from "./pages/exams/ResultEntry";
import Classes from "./pages/classes/Classes";
import AddClass from "./pages/classes/AddClass";
import ClassDetails from "./pages/classes/ClassDetails";
import FacultyDashboard from "./pages/faculty/FacultyDashboard";

// "/" sends a logged-in user to their own dashboard, everyone else to login
function HomeRedirect() {
    const { isAuthenticated, user } = useAuth();
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    return <Navigate to={homeForRole(user?.role) || "/login"} replace />;
}

// Small helper so every route below stays one short line.
// roles = list of roles that may open the page. No list = any logged-in user.
const guard = (element, roles) => <ProtectedRoute allowedRoles={roles}>{element}</ProtectedRoute>;

function App() {
    return (
        <ToastProvider>
            <BrowserRouter>
                <Routes>

                    {/* Public pages */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/forgot-password" element={<ForgetPassword />} />

                    <Route path="/" element={<HomeRedirect />} />

                    {/* Any logged-in user */}
                    <Route path="/changePassword" element={guard(<ChangePassword />)} />

                    {/* CHANGED (NEW): admin and faculty profile page (students use /students/:id) */}
                    <Route path="/profile" element={guard(<Profile />, ["admin", "teacher"])} />

                    {/* ADMIN only */}
                    <Route path="/admin" element={guard(<AdminDashboard />, ["admin"])} />
                    <Route path="/students" element={guard(<Students />, ["admin"])} />
                    <Route path="/students/add" element={guard(<AddStudent />, ["admin"])} />
                    <Route path="/students/:id/edit" element={guard(<EditStudent />, ["admin"])} />
                    <Route path="/admin/faculty" element={guard(<FacultyList />, ["admin"])} />
                    <Route path="/admin/faculty/add" element={guard(<AddFaculty />, ["admin"])} />
                    {/* CHANGED (NEW): edit / update / delete one faculty member */}
                    <Route path="/admin/faculty/:id/edit" element={guard(<EditFaculty />, ["admin"])} />

                    {/* Student profile: admin and faculty can open any, a student only their own
                        (StudentProfile itself sends a student away from other ids) */}
                    <Route path="/students/:id" element={guard(<StudentProfile />, ["admin", "teacher", "student"])} />

                    {/* CHANGED: ACADEMICS (Youvan's modules) are handled by the FACULTY only. The admin does NOT manage them.
                        Students can only view their own attendance, results and the courses. */}
                    {/* Mark attendance: faculty only */}
                    <Route path="/attendance" element={guard(<Attendance />, ["teacher"])} />
                    {/* Attendance report: faculty pick any student, a student sees only their own */}
                    <Route path="/attendance/report" element={guard(<AttendanceReport />, ["teacher", "student"])} />
                    {/* Results: faculty pick any student, a student sees only their own */}
                    <Route path="/marks" element={guard(<ExamResults />, ["teacher", "student"])} />
                    {/* Enter marks: faculty only */}
                    <Route path="/marks/add" element={guard(<ResultEntry />, ["teacher"])} />
                    {/* Courses: faculty manage them (add, edit, delete), students can only view */}
                    <Route path="/classes" element={guard(<Classes />, ["teacher", "student"])} />
                    <Route path="/classes/add" element={guard(<AddClass />, ["teacher"])} />
                    <Route path="/classes/:id" element={guard(<ClassDetails />, ["teacher", "student"])} />

                    {/* FACULTY only */}
                    <Route path="/faculty" element={guard(<FacultyDashboard />, ["teacher"])} />

                    {/* STUDENT only */}
                    <Route path="/student" element={guard(<StudentDashboard />, ["student"])} />

                    {/* Wrong URLs go to "/" which then picks login or the right dashboard */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </ToastProvider>
    );
}

export default App;