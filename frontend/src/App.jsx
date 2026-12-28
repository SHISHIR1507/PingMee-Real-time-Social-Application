import { Routes, Route, Navigate } from "react-router";
import { Toaster } from "react-hot-toast";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SignUpPage from "./pages/SignUpPage.jsx";
import OnboardingPage from "./pages/OnboardingPage.jsx";
import NotificationsPage from "./pages/NotificationsPage.jsx";
import ChatPage from "./pages/ChatPage.jsx";
import CallPage from "./pages/CallPage.jsx";
import FriendsPage from "./pages/FriendsPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import PageLoader from "./components/PageLoader.jsx";
import ServerError from "./components/ServerError.jsx";
import Layout from "./components/Layout.jsx";
import useAuthUser from "./hooks/useAuthUser.js";
import { useThemeStore } from "./store/useThemeStore.js";

const toastStyle = {
  style: {
    borderRadius: "999px",
    background: "oklch(var(--b3))",
    color: "oklch(var(--bc))",
    border: "1px solid oklch(var(--bc) / .1)",
    fontWeight: 600,
  },
  success: { iconTheme: { primary: "oklch(var(--p))", secondary: "oklch(var(--pc))" } },
};

const App = () => {
  const { isLoading, authUser, error, refetch } = useAuthUser();
  const { theme } = useThemeStore();
  const isAuthenticated = Boolean(authUser);
  const isOnboarded = authUser?.isOnboarded;
  const home = isOnboarded ? "/" : "/onboarding";
  const gate = !isAuthenticated ? "/login" : "/onboarding";

  if (isLoading) return <div data-theme={theme}><PageLoader /></div>;
  if (error && !authUser) {
    return (
      <div className="min-h-screen" data-theme={theme}>
        <ServerError onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-100 text-base-content" data-theme={theme}>
      <Routes>
        <Route element={isAuthenticated && isOnboarded ? <Layout /> : <Navigate to={gate} />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/friends" element={<FriendsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/chat/:id" element={<ChatPage />} />
        </Route>

        <Route path="/signup" element={!isAuthenticated ? <SignUpPage /> : <Navigate to={home} />} />
        <Route path="/login" element={!isAuthenticated ? <LoginPage /> : <Navigate to={home} />} />
        <Route
          path="/onboarding"
          element={isAuthenticated ? (!isOnboarded ? <OnboardingPage /> : <Navigate to="/" />) : <Navigate to="/login" />}
        />
        <Route path="/call/:id" element={isAuthenticated && isOnboarded ? <CallPage /> : <Navigate to={gate} />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Toaster position="top-center" toastOptions={toastStyle} />
    </div>
  );
};

export default App;
