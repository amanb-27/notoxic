import { Toaster } from "react-hot-toast";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import GuestRoute from "./utils/GuestRoute";
import LoginPage from "./pages/LoginPage";
import CreateAccount from "./pages/CreateAccount";
import VerifyEmail from "./pages/VerifyEmail";
import CompleteAccount from "./pages/CompleteAccount";
import ResetPassword from "./pages/ResetPassword";
import VerifyResetOtp from "./pages/VerifyResetOtp";
import DashboardPage from "./pages/DashboardPage";
import ProtectedRoute from "./utils/ProtectedRoute";
import ApiKeysPage from "./pages/ApiKeysPage";
import ChangePassword from "./pages/ChangePassword";
import LandingPage from "./pages/LandingPage";
import BuyCreditsPage from "./pages/BuyCreditsPage";

function App() {
  const location = useLocation();

  return (
    <>
      <Toaster position="top-center" reverseOrder={false} />
      <Routes>
        <Route
          path="/login"
          element={
            <GuestRoute>
              <LoginPage />
            </GuestRoute>
          }
        />
        <Route
          path="/create-an-account"
          element={
            <GuestRoute>
              <CreateAccount />
            </GuestRoute>
          }
        />
        <Route
          path="/verify-email"
          element={
            <GuestRoute>
              <VerifyEmail />
            </GuestRoute>
          }
        />
        <Route
          path="/complete-account"
          element={
            <GuestRoute>
              <CompleteAccount />
            </GuestRoute>
          }
        />
        <Route
          path="/reset-password"
          element={
            <GuestRoute>
              <ResetPassword />
            </GuestRoute>
          }
        />
        <Route
          path="/verify-reset-password-otp"
          element={
            location.state?.email || location.state?.password ? (
              <GuestRoute>
                <VerifyResetOtp />
              </GuestRoute>
            ) : (
              <Navigate to="/reset-password" replace />
            )
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        <Route 
        path="/api-keys"
        element={
          <ProtectedRoute>
            <ApiKeysPage/>
          </ProtectedRoute>
        }/>
        
        <Route
          path="/change-password"
          element={
            <ProtectedRoute>
              <ChangePassword />
            </ProtectedRoute>
          }
        />

        <Route
          path="/buy-credits"
          element={
            <ProtectedRoute>
              <BuyCreditsPage />
            </ProtectedRoute>
          }
        />

        <Route path="/" element={<LandingPage/>}/>
      </Routes>
    </>
  );
}

export default App
