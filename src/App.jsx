/*
  This file sets up the main app layout and routing.
  It decides which pages are public, which pages require login,
  and passes editing state to the pages that need it.
*/
import { useState } from "react";
import { useAppContext } from "./context/AppContext";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes
} from "react-router-dom";

import Header from "./components/Header";
import Register from "./components/Register";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import EventForm from "./components/EventForm";
import Help from "./components/Help";

/*
  <=== Route Protection ===>
  This wrapper blocks access to private pages until a user is logged in.
  Using one reusable guard keeps the route rules consistent across the app.
*/
function ProtectedRoute({ currentUser, children }) {
  // If no user is logged in, send the visitor back to the login page.
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // Otherwise, render the protected page that was passed in.
  return children;
}

export default function App() {
  /*
    <=== Shared App State ===>
    currentUser decides which pages the user can access.
    editingEvent stores the event being edited so the form can switch
    between add mode and edit mode without changing routes.
  */
  const { currentUser } = useAppContext();
  const [editingEvent, setEditingEvent] = useState(null);

  return (
    <BrowserRouter>
      {/*
        <=== Shared Layout ===>
        The header stays visible on every page so navigation is always available.
      */}
      <Header setEditingEvent={setEditingEvent} />

      <main className="app-main">
        <Routes>
          {/* Send the user to the correct starting page based on login state. */}
          <Route
            path="/"
            element={
              <Navigate
                to={currentUser ? "/dashboard" : "/login"}
                replace
              />
            }
          />

          {/* Keep login public, but skip it once the user is already signed in. */}
          <Route
            path="/login"
            element={
              currentUser ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <Login />
              )
            }
          />

          {/* Keep registration public for new users, but hide it from signed-in users. */}
          <Route
            path="/register"
            element={
              currentUser ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <Register />
              )
            }
          />

          {/* Help stays public so users can get guidance before logging in. */}
          <Route path="/help" element={<Help />} />

          {/* Only logged-in users should be able to view saved events. */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute currentUser={currentUser}>
                <Dashboard setEditingEvent={setEditingEvent} />
              </ProtectedRoute>
            }
          />

          {/*
            Reuse one form for both adding and editing events.
            The editingEvent state tells the form which mode it should use.
          */}
          <Route
            path="/add-event"
            element={
              <ProtectedRoute currentUser={currentUser}>
                <EventForm
                  editingEvent={editingEvent}
                  setEditingEvent={setEditingEvent}
                />
              </ProtectedRoute>
            }
          />

          {/* Catch unknown URLs and send the user somewhere valid. */}
          <Route
            path="*"
            element={
              <Navigate
                to={currentUser ? "/dashboard" : "/login"}
                replace
              />
            }
          />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
