import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";

// Lazy-loaded pages for faster initial load
const Login = lazy(() => import("./auth/Login"));
const Register = lazy(() => import("./auth/Register"));
const Home = lazy(() => import("./Pages/Home"));
const UserDashboard = lazy(() => import("./Pages/UserDashboard"));
const UserTickets = lazy(() => import("./Pages/UserTickets"));
const TicketDetail = lazy(() => import("./Pages/TicketDetail"));
const CreateTicket = lazy(() => import("./Pages/CreateTicket"));
const KBSearch = lazy(() => import("./components/KBSearch"));

const AgentDashboard = lazy(() => import("./Pages/AgentDashboard"));
const AgentQueue = lazy(() => import("./Pages/AgentQueue"));
const AgentTicketChat = lazy(() => import("./Pages/AgentTicketChat"));

const AdminDashboard = lazy(() => import("./Pages/AdminDashboard"));
const StaffManagement = lazy(() => import("./Pages/StaffManagement"));
const StaffForm = lazy(() => import("./Pages/StaffForm"));
const ManageFAQ = lazy(() => import("./Pages/ManageFAQ"));
const ManageKBSearch = lazy(() => import("./Pages/ManageKBSearch"));
const LeaveRequest = lazy(() => import("./Pages/LeaveRequest"));
const AdminTicketList = lazy(() => import("./Pages/AdminTicketList"));
const ProfilePage = lazy(() => import("./Pages/ProfilePage"));

// ---------------- Role-based Protected Route ----------------
function RequireAuth({ children, allowedRoles }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />;

  return children;
}

// ---------------- Main App ----------------
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<div>Loading...</div>}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="*" element={<Navigate to="/" />} />

            {/* Generic Protected Routes */}
            <Route path="/profile" element={<RequireAuth allowedRoles={[1, 2, 3]}><ProfilePage /></RequireAuth>} />

            {/* User Routes (role=2) */}
            <Route
              path="/user"
              element={
                <RequireAuth allowedRoles={[2]}>
                  <UserDashboard />
                </RequireAuth>
              }
            />

            <Route
              path="/user/tickets"
              element={
                <RequireAuth allowedRoles={[2]}>
                  <UserTickets />
                </RequireAuth>
              }
            />

            <Route
              path="/user/create-ticket"
              element={
                <RequireAuth allowedRoles={[2]}>
                  <CreateTicket />
                </RequireAuth>
              }
            />

            <Route
              path="/user/ticket/:id"
              element={
                <RequireAuth allowedRoles={[2]}>
                  <TicketDetail />
                </RequireAuth>
              }
            />

            <Route
              path="/kb"
              element={
                <RequireAuth allowedRoles={[2]}>
                  <KBSearch />
                </RequireAuth>
              }
            />

            {/* Agent Routes (role=3) */}
            <Route
              path="/agent"
              element={
                <RequireAuth allowedRoles={[3]}>
                  <AgentDashboard />
                </RequireAuth>
              }
            />
            <Route
              path="/agent/queue"
              element={
                <RequireAuth allowedRoles={[3]}>
                  <AgentQueue />
                </RequireAuth>
              }
            />
            <Route
              path="/agent/ticket/:id"
              element={
                <RequireAuth allowedRoles={[3]}>
                  <AgentTicketChat />
                </RequireAuth>
              }
            />

            {/* Admin Routes (role=1) */}
            <Route
              path="/admin/dashboard"
              element={
                <RequireAuth allowedRoles={[1]}>
                  <AdminDashboard />
                </RequireAuth>
              }
            />
            <Route
              path="/admin/tickets-overview"
              element={
                <RequireAuth allowedRoles={[1]}>
                  <AdminTicketList />
                </RequireAuth>
              }
            />
            <Route
              path="/admin/staff-management"
              element={
                <RequireAuth allowedRoles={[1]}>
                  <StaffManagement />
                </RequireAuth>
              }
            />
            <Route
              path="/admin/staff/add"
              element={
                <RequireAuth allowedRoles={[1]}>
                  <StaffForm />
                </RequireAuth>
              }
            />
            <Route
              path="/admin/staff/:id"
              element={
                <RequireAuth allowedRoles={[1]}>
                  <StaffForm />
                </RequireAuth>
              }
            />
            <Route
              path="/admin/manage-faq"
              element={
                <RequireAuth allowedRoles={[1]}>
                  <ManageFAQ />
                </RequireAuth>
              }
            />
            <Route
              path="/admin/manage-kb"
              element={
                <RequireAuth allowedRoles={[1]}>
                  <ManageKBSearch />
                </RequireAuth>
              }
            />
            <Route
              path="/admin/leave-request"
              element={
                <RequireAuth allowedRoles={[1]}>
                  <LeaveRequest />
                </RequireAuth>
              }
            />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
