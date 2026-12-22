import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { FlashProvider } from "./context/FlashContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import FlashAlert from "./components/FlashAlert";
import ProtectedRoute from "./components/ProtectedRoute";
import ListingsPage from "./pages/ListingsPage";
import ListingDetailPage from "./pages/ListingDetailPage";
import NewListingPage from "./pages/NewListingPage";
import EditListingPage from "./pages/EditListingPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  return (
    <BrowserRouter>
      <FlashProvider>
        <AuthProvider>
          <div className="app-shell">
            <Navbar />
            <FlashAlert />
            <main className="main-container">
              <Routes>
                <Route path="/" element={<Navigate to="/listings" replace />} />
                <Route path="/listings" element={<ListingsPage />} />
                <Route
                  path="/listings/new"
                  element={
                    <ProtectedRoute>
                      <NewListingPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/listings/:id" element={<ListingDetailPage />} />
                <Route
                  path="/listings/:id/edit"
                  element={
                    <ProtectedRoute>
                      <EditListingPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </AuthProvider>
      </FlashProvider>
    </BrowserRouter>
  );
}
