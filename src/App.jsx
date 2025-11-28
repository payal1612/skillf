import { useState, useEffect } from 'react';
import LandingPage from './pages/LandingPage.jsx';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import Dashboard from './components/Dashboard.jsx';
import UserProfile from './components/UserProfile.jsx';
import CertificatesPage from './components/CertificatesPage.jsx';
import ExamStatusPage from './components/ExamStatusPage.jsx';
import AdminPanel from './components/AdminPanel.jsx';
import InstructorPanel from './components/InstructorPanel.jsx';
import ExamGenerator from './components/ExamGenerator.jsx';
import ExamInterface from './components/ExamInterface.jsx';
import ExamResults from './components/ExamResults.jsx';
import SkillsPage from './components/SkillsPage.jsx';
import LeaderboardPage from './components/LeaderboardPage.jsx';
import AnalyticsPage from './components/AnalyticsPage.jsx';
import AchievementsPage from './components/AchievementsPage.jsx';
import Header from './components/Header.jsx';

function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [examData, setExamData] = useState(null);
  const [examResults, setExamResults] = useState(null);

  // ---------------------------------------------
  // RESTORE SESSION ON PAGE RELOAD
  // ---------------------------------------------
  useEffect(() => {
    const checkExistingSession = () => {
      try {
        const savedUser = localStorage.getItem('skillforge_user');
        const savedAuth = localStorage.getItem('skillforge_auth');
        const savedPage = localStorage.getItem("skillforge_page");

        if (savedUser && savedAuth === 'true') {
          const userData = JSON.parse(savedUser);
          setUser(userData);
          setIsAuthenticated(true);

          // Restore last visited page (Fix for admin back button)
          if (savedPage) {
            setCurrentPage(savedPage);
          } else {
            // First-time session load fallback
            if (userData.role === "admin") {
              setCurrentPage('admin');
            } else if (userData.role === "instructor") {
              setCurrentPage('instructor');
            } else {
              setCurrentPage('dashboard');
            }
          }
        }
      } catch (error) {
        localStorage.removeItem('skillforge_user');
        localStorage.removeItem('skillforge_auth');
        localStorage.removeItem('skillforge_page');
      } finally {
        setIsLoading(false);
      }
    };

    checkExistingSession();
  }, []);

  // Save current page to localStorage whenever it changes
  useEffect(() => {
    if (isAuthenticated) {
      localStorage.setItem("skillforge_page", currentPage);
    }
  }, [currentPage, isAuthenticated]);

  // ---------------------------------------------
  // NAVIGATION HELPERS
  // ---------------------------------------------
  const goToLogin = () => setCurrentPage('login');
  const goToRegister = () => setCurrentPage('register');
  const goToLanding = () => setCurrentPage('landing');
  const goToDashboard = () => setCurrentPage('dashboard');

  // ---------------------------------------------
  // LOGIN HANDLER (ROLE BASED REDIRECT)
  // ---------------------------------------------
  const handleLogin = (userData) => {
    try {
      setUser(userData);
      setIsAuthenticated(true);

      localStorage.setItem('skillforge_user', JSON.stringify(userData));
      localStorage.setItem('skillforge_auth', 'true');

      // First-time login redirect
      if (userData.role === "admin") {
        setCurrentPage('admin');
      } else if (userData.role === "instructor") {
        setCurrentPage('instructor');
      } else {
        setCurrentPage('dashboard');
      }

    } catch (error) {
      console.error('Login Error:', error);
    }
  };

  // ---------------------------------------------
  // REGISTER HANDLER
  // ---------------------------------------------
  const handleRegister = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
    setCurrentPage('dashboard');

    localStorage.setItem('skillforge_user', JSON.stringify(userData));
    localStorage.setItem('skillforge_auth', 'true');
  };

  // ---------------------------------------------
  // UPDATE USER
  // ---------------------------------------------
  const handleUpdateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('skillforge_user', JSON.stringify(updatedUser));
  };

  // ---------------------------------------------
  // LOGOUT
  // ---------------------------------------------
  const handleLogout = () => {
    setUser(null);
    setIsAuthenticated(false);
    setCurrentPage('landing');

    localStorage.removeItem('skillforge_user');
    localStorage.removeItem('skillforge_auth');
    localStorage.removeItem('skillforge_page');
  };

  // ---------------------------------------------
  // EXAM FLOW
  // ---------------------------------------------
  const handleStartExam = (data) => {
    setExamData(data);
    setCurrentPage('exam');
  };

  const handleExamComplete = (results) => {
    setExamResults(results);
    setCurrentPage('results');
  };

  const handleRetakeExam = () => {
    setExamResults(null);
    setCurrentPage('exam-generator');
  };

  const handleGenerateExamFromSkill = () => {
    setCurrentPage('exam-generator');
  };

  // ---------------------------------------------
  // SHOW LOADING SCREEN WHILE RESTORING
  // ---------------------------------------------
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 to-blue-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading SkillForge AI...</p>
        </div>
      </div>
    );
  }

  // ---------------------------------------------
  // RENDER PAGES
  // ---------------------------------------------
  return (
    <div className="min-h-screen bg-white">

      {!isAuthenticated && (
        <Header 
          goToLogin={goToLogin} 
          goToRegister={goToRegister}
          user={user}
          onLogout={handleLogout}
        />
      )}

      {/* Public Pages */}
      {currentPage === 'landing' && !isAuthenticated && (
        <LandingPage goToLogin={goToLogin} goToRegister={goToRegister} />
      )}

      {currentPage === 'login' && !isAuthenticated && (
        <Login 
          goToRegister={goToRegister} 
          goToLanding={goToLanding}
          onLogin={handleLogin}
        />
      )}

      {currentPage === 'register' && !isAuthenticated && (
        <Register 
          goToLogin={goToLogin} 
          goToLanding={goToLanding}
          onRegister={handleRegister}
        />
      )}

      {/* Authenticated User Pages */}
      {currentPage === 'dashboard' && isAuthenticated && (
        <Dashboard 
          user={user} 
          onLogout={handleLogout}
          onNavigate={setCurrentPage}
        />
      )}

      {currentPage === 'profile' && isAuthenticated && (
        <UserProfile 
          user={user}
          onUpdateUser={handleUpdateUser}
          onBack={goToDashboard}
        />
      )}

      {currentPage === 'certificates' && isAuthenticated && (
        <CertificatesPage onBack={goToDashboard} />
      )}

      {currentPage === 'exam-status' && isAuthenticated && (
        <ExamStatusPage onBack={goToDashboard} onStartExam={handleStartExam} />
      )}

      {/* Admin Panel */}
      {currentPage === 'admin' && isAuthenticated && (
        <AdminPanel onBack={goToDashboard} />
      )}

      {/* Instructor Panel */}
      {currentPage === 'instructor' && isAuthenticated && (
        <InstructorPanel 
          onBack={goToDashboard}
          onCreateExam={() => setCurrentPage('exam-generator')}
        />
      )}

      {/* Skill & Exam Pages */}
      {currentPage === 'skills' && isAuthenticated && (
        <SkillsPage 
          onGenerateExam={handleGenerateExamFromSkill}
          onBack={goToDashboard}
        />
      )}

      {currentPage === 'leaderboard' && isAuthenticated && <LeaderboardPage />}
      {currentPage === 'analytics' && isAuthenticated && <AnalyticsPage />}
      {currentPage === 'achievements' && isAuthenticated && <AchievementsPage />}

      {currentPage === 'exam-generator' && isAuthenticated && (
        <ExamGenerator onBack={goToDashboard} onStartExam={handleStartExam} />
      )}

      {currentPage === 'exam' && isAuthenticated && examData && (
        <ExamInterface 
          examData={examData}
          onExamComplete={handleExamComplete}
          onBack={() => setCurrentPage('exam-generator')}
        />
      )}

      {currentPage === 'results' && isAuthenticated && examResults && (
        <ExamResults 
          results={examResults}
          onRetakeExam={handleRetakeExam}
          onBackToDashboard={goToDashboard}
        />
      )}

    </div>
  );
}

export default App;
