import WorkspaceTools from './pages/WorkspaceTools';
import VisitBoard from './pages/VisitBoard';
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { PatientProvider } from './contexts/PatientContext';
import LandingPage from './pages/LandingPage';
import PatientWelcome from './pages/patient/WelcomeScreen';
import PatientForm from './pages/patient/IntakeForm';
import PatientReview from './pages/patient/ReviewSummary';
import PatientResult from './pages/patient/ResultScreen';
import PatientWaiting from './pages/patient/WaitingScreen';
import Login from './pages/Login';
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
import DoctorDashboard from './pages/DoctorDashboard';
import DoctorAppointments from './pages/DoctorAppointments';
import DoctorSchedule from './pages/DoctorSchedule';
import DoctorReports from './pages/DoctorReports';
import ReceptionDashboard from './pages/ReceptionDashboard';
import PatientDashboard from './pages/patient/PatientDashboard';
import HealthAnalytics from './pages/patient/HealthAnalytics';
import MedicalHistory from './pages/patient/MedicalHistory';
import MedicalReports from './pages/patient/MedicalReports';
import EmergencyPage from './pages/patient/EmergencyPage';
import Appointments from './pages/patient/Appointments';
import AIRiskAnalysis from './pages/patient/AIRiskAnalysis';
import DoctorsList from './pages/patient/DoctorsList';
import PrivateRoute from './components/PrivateRoute';

const App = () => {
    return (
        <AuthProvider>
            <LanguageProvider>
                <ThemeProvider>
                    <PatientProvider>
                        <Router>
                            <Routes>
                                <Route path="/login" element={<Login />} />

                                {/* Patient Check-In Flow */}
                                <Route path="/patient" element={<Navigate to="/patient/start" replace />} />
                                <Route path="/patient/start" element={<PatientWelcome />} />
                                <Route path="/patient/form" element={<PatientForm />} />
                                <Route path="/patient/review" element={<PatientReview />} />
                                <Route path="/patient/result" element={<PatientResult />} />
                                <Route path="/patient/waiting" element={<PatientWaiting />} />

                                {/* Alias for backward compatibility */}
                                <Route path="/kiosk" element={<Navigate to="/patient/start" replace />} />

                                <Route
                                    path="/nurse"
                                    element={
                                        <PrivateRoute roles={['nurse', 'admin']}>
                                            <VisitBoard />
                                        </PrivateRoute>
                                    }
                                />

                                <Route
                                    path="/doctor"
                                    element={
                                        <PrivateRoute roles={['doctor', 'admin']}>
                                            <DoctorDashboard />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/doctor/appointments"
                                    element={
                                        <PrivateRoute roles={['doctor', 'admin']}>
                                            <DoctorAppointments />
                                        </PrivateRoute>
                                    }
                                />

                                <Route
                                    path="/doctor/schedule"
                                    element={
                                        <PrivateRoute roles={['doctor', 'admin']}>
                                            <DoctorSchedule />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/doctor/reports"
                                    element={
                                        <PrivateRoute roles={['doctor', 'admin']}>
                                            <DoctorReports />
                                        </PrivateRoute>
                                    }
                                />

                                <Route
                                    path="/admin/patients"
                                    element={
                                        <PrivateRoute roles={['admin']}>
                                            <VisitBoard />
                                        </PrivateRoute>
                                    }
                                />

                                <Route
                                    path="/admin"
                                    element={
                                        <PrivateRoute roles={['admin']}>
                                            <React.Suspense fallback={<div role="status">Loading dashboard…</div>}><AdminDashboard /></React.Suspense>
                                        </PrivateRoute>
                                    }
                                />

                                <Route
                                    path="/reception"
                                    element={
                                        <PrivateRoute roles={['receptionist', 'admin']}>
                                            <ReceptionDashboard />
                                        </PrivateRoute>
                                    }
                                />

                                <Route
                                    path="/reports"
                                    element={
                                        <PrivateRoute roles={['doctor', 'admin']}>
                                            <DoctorReports />
                                        </PrivateRoute>
                                    }
                                />

                                <Route
                                    path="/triage-queue"
                                    element={
                                        <PrivateRoute roles={['nurse', 'doctor', 'admin']}>
                                            <VisitBoard />
                                        </PrivateRoute>
                                    }
                                />

                                {/* Logged-in Patient Portal */}
                                <Route
                                    path="/patient/portal"
                                    element={
                                        <PrivateRoute roles={['patient', 'admin']}>
                                            <PatientDashboard />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/patient/portal/health"
                                    element={
                                        <PrivateRoute roles={['patient', 'admin']}>
                                            <HealthAnalytics />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/patient/portal/appointments"
                                    element={
                                        <PrivateRoute roles={['patient', 'admin']}>
                                            <Appointments />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/patient/portal/reports"
                                    element={
                                        <PrivateRoute roles={['patient', 'admin']}>
                                            <MedicalReports />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/patient/portal/ai-risk"
                                    element={
                                        <PrivateRoute roles={['patient', 'admin']}>
                                            <AIRiskAnalysis />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/patient/portal/doctors"
                                    element={
                                        <PrivateRoute roles={['patient', 'admin']}>
                                            <DoctorsList />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/patient/portal/history"
                                    element={
                                        <PrivateRoute roles={['patient', 'admin']}>
                                            <MedicalHistory />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/patient/portal/profile"
                                    element={
                                        <PrivateRoute roles={['patient', 'admin']}>
                                            <WorkspaceTools />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/patient/portal/settings"
                                    element={
                                        <PrivateRoute roles={['patient', 'admin']}>
                                            <WorkspaceTools />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/patient/portal/emergency"
                                    element={
                                        <PrivateRoute roles={['patient', 'admin']}>
                                            <EmergencyPage />
                                        </PrivateRoute>
                                    }
                                />
                                <Route
                                    path="/patient/portal/notifications"
                                    element={
                                        <PrivateRoute roles={['patient', 'doctor', 'admin']}>
                                            <WorkspaceTools />
                                        </PrivateRoute>
                                    }
                                />
                                <Route path="/portal" element={<LandingPage />} />
                                <Route path="/" element={<LandingPage />} />

                                {/* Profile & Settings Routes (Global) */}
                                <Route path="/profile" element={<PrivateRoute><WorkspaceTools /></PrivateRoute>} />
                                <Route path="/change-password" element={<PrivateRoute><WorkspaceTools /></PrivateRoute>} />
                                <Route path="/settings" element={<PrivateRoute><WorkspaceTools /></PrivateRoute>} />
                                <Route path="/activity" element={<PrivateRoute roles={['admin']}><WorkspaceTools /></PrivateRoute>} />

                                {/* Catch all redirect to login */}
                                <Route path="*" element={<Navigate to="/login" replace />} />
                            </Routes>
                        </Router>
                    </PatientProvider>
                </ThemeProvider>
            </LanguageProvider>
        </AuthProvider>
    );
};

export default App;
