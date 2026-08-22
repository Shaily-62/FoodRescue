import FoodRescueApp from "./components/FoodRescueApp";

export default function App() {
  return <FoodRescueApp />;
}


// import { BrowserRouter, Routes, Route } from "react-router-dom";

// import { AuthProvider } from "./context/AuthContext";
// import ProtectedRoute from "./components/ProtectedRoute";

// // Auth Pages
// import Login from "./pages/Login";
// import Signup from "./pages/SignUp";

// // Dashboard Pages
// import RestaurantDashboard from "./pages/RestaurantDashboard";
// import NGODashboard from "./pages/NGODashboard";
// import VolunteerDashboard from "./pages/VolunteerDashboard";


// // Unauthorized Page
// const Unauthorized = () => {
//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-50">
//       <div className="text-center">
//         <div className="text-6xl mb-4">🚫</div>

//         <h1 className="text-3xl font-bold text-red-500">
//           Access Denied
//         </h1>

//         <p className="text-gray-500 mt-2">
//           You don't have permission to access this page.
//         </p>
//       </div>
//     </div>
//   );
// };


// function App() {
//   return (
//     <BrowserRouter>

//       <AuthProvider>

//         <Routes>

//           {/* =========================
//               AUTHENTICATION ROUTES
//           ========================== */}

//           <Route
//             path="/login"
//             element={<Login />}
//           />

//           <Route
//             path="/signup"
//             element={<Signup />}
//           />


//           {/* =========================
//               RESTAURANT ROUTE
//           ========================== */}

//           <Route
//             path="/restaurant/dashboard"
//             element={
//               <ProtectedRoute allowedRole="restaurant">
//                 <RestaurantDashboard />
//               </ProtectedRoute>
//             }
//           />


//           {/* =========================
//               NGO ROUTE
//           ========================== */}

//           <Route
//             path="/ngo/dashboard"
//             element={
//               <ProtectedRoute allowedRole="ngo">
//                 <NGODashboard />
//               </ProtectedRoute>
//             }
//           />


//           {/* =========================
//               VOLUNTEER ROUTE
//           ========================== */}

//           <Route
//             path="/volunteer/dashboard"
//             element={
//               <ProtectedRoute allowedRole="volunteer">
//                 <VolunteerDashboard />
//               </ProtectedRoute>
//             }
//           />


//           {/* =========================
//               UNAUTHORIZED
//           ========================== */}

//           <Route
//             path="/unauthorized"
//             element={<Unauthorized />}
//           />


//           {/* =========================
//               DEFAULT ROUTE
//           ========================== */}

//           <Route
//             path="*"
//             element={<Login />}
//           />

//         </Routes>

//       </AuthProvider>

//     </BrowserRouter>
//   );
// }

// export default App;