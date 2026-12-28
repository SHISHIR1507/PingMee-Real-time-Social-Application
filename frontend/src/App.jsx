import React from 'react'
import { Routes, Route , Navigate } from "react-router";
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignUpPage from './pages/SignUpPage.jsx';
import OnboardingPage from './pages/OnboardingPage.jsx';
import NotificationsPage from './pages/NotificationsPage.jsx';
import ChatPage from './pages/ChatPage.jsx';
import CallPage from './pages/CallPage.jsx';  
import { Toaster } from 'react-hot-toast';
import PageLoader from './components/PageLoader.jsx';
import useAuthUser from './hooks/useAuthUser.js';
import Layout from './components/Layout.jsx';
import { useThemeStore } from './store/useThemeStore.js';
import FriendsPage from './pages/FriendsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ServerError from './components/ServerError.jsx';


const App = () => {
  const {isLoading,authUser,error,refetch}=useAuthUser()
  const {theme} = useThemeStore()
  const isAuthenticated = Boolean(authUser)
  const isOnboarded = authUser?.isOnboarded


  if(isLoading) return <PageLoader/>
  if(error && !authUser) return (
    <div className="min-h-screen" data-theme={theme}>
      <ServerError onRetry={() => refetch()} />
    </div>
  )

  return (
    <div className="h-screen " data-theme={theme}>
      <Routes>
        <Route path="/" element={isAuthenticated && isOnboarded ? (
          <Layout showSidebar={true}>
          <HomePage />
          </Layout>
        ) : (
          <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
        )} />

        <Route path="/signup" element={!isAuthenticated ? <SignUpPage />: <Navigate to={ isOnboarded ? "/" : "/onboarding"} />
        }/>

        <Route path="/login" element={!isAuthenticated ? <LoginPage />: <Navigate to={ isOnboarded ? "/" : "/onboarding"} />
        }/>

        <Route path="/friends" element={
          isAuthenticated && isOnboarded ? (
            <Layout showSidebar={true}>
              <FriendsPage />
            </Layout>
          ) : (
            <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
          )
        } />

        <Route path="/onboarding" element={isAuthenticated ? (
          !isOnboarded ? (
            <OnboardingPage />
          ):( <Navigate to="/" />)
        ):( <Navigate to="/login"/>)} />

        <Route path="/notifications" element={
          isAuthenticated && isOnboarded ? (
            <Layout showSidebar={true}>
              <NotificationsPage />
            </Layout>
          ) : (
            <Navigate to={!isAuthenticated? "/login" : "/onboarding"} />

        ) } />

        <Route path="/chat/:id"
          element={
            isAuthenticated && isOnboarded ? (
              <Layout showSidebar={false}>
                <ChatPage />
              </Layout>
            ) : (
              <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
            )
          }
        />

        <Route path="/call/:id"
          element={
            isAuthenticated && isOnboarded ? (
              <CallPage />
            ) : (
              <Navigate to={!isAuthenticated ? "/login" : "/onboarding"} />
            )
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Toaster />
    </div>
  )
}

export default App