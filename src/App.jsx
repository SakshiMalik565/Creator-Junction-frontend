import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Dashboard from "./pages/Dasboard";
import ProtectedRoute from "./Routes/protectedRoute";
import { AuthProvider } from "./context/authContext";
import Layout from "./components/layout";
import { Toaster } from "react-hot-toast";
import VerifyOtp from "./pages/VerifyOtp";
import CreateAsset from "./pages/createAsset";
import MyAssets from "./pages/MyAsset";
import Inbox from "./pages/inbox";
import ChatPage from "./pages/ChatPage";
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" />
        <Routes>

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Public Routes */}
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/verify-otp" element={<VerifyOtp />} />


          {/* Protected Routes with Layout */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/create-asset"
            element={
              <ProtectedRoute>
                <Layout>
                  <CreateAsset />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-assets"
            element={
                <ProtectedRoute>
              <Layout>
                <MyAssets />
              </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/inbox"
            element={
              <ProtectedRoute>
                <Layout>
                  <Inbox />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/chat/:id"
            element={
              <ProtectedRoute>
                <Layout>
                  <ChatPage />
                </Layout>
              </ProtectedRoute>
            }
          />


        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;