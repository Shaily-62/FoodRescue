import FoodRescueApp from "./components/FoodRescueApp";

// export default function App() {
//   return <FoodRescueApp />;
// }


import React, { useState } from "react";
import Landing from "./components/Landing";
// import AuthModal from "./AuthModal"; // or inline AuthModal from previous code
// import AppDashboard from "./AppDashboard";

export default function Root() {
  const [currentUser, setCurrentUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authRole, setAuthRole] = useState("donor"); // 'donor' | 'ngo'

  const handleGetStarted = (role) => {
    setAuthRole(role);
    setShowAuthModal(true);
  };

  if (!currentUser && !showAuthModal) {
    return (
      <Landing
        onGetStarted={handleGetStarted}
        onLoginClick={() => setShowAuthModal(true)}
      />
    );
  }

  if (!currentUser && showAuthModal) {
    return (
      <AuthModal
        initialRole={authRole}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setShowAuthModal(false);
        }}
        onBackToLanding={() => setShowAuthModal(false)}
      />
    );
  }

  return <AppDashboard currentUser={currentUser} onLogout={() => setCurrentUser(null)} />;
}