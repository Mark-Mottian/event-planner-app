/*
  This file renders the fixed navigation bar.
  It adjusts the available links based on login state and also handles logout,
  so navigation stays consistent across the whole app.
*/
import { useAppContext } from "../context/AppContext";
import { NavLink, useNavigate } from "react-router-dom";
import { Button, Container, Navbar } from "react-bootstrap";

/*
  <=== Header Component ===>
  setEditingEvent is passed in so navigation can clear edit mode when needed.
*/
export default function Header({ setEditingEvent }) {
  /*
    <=== Header Data ===>
    currentUser controls which links should be shown.
    logoutUser clears the active session from shared state.
  */
  const { currentUser, logoutUser } = useAppContext();

  // navigate sends the user to the correct page after logout.
  const navigate = useNavigate();

  /*
    <=== Logout Handler ===>
    Clear the saved user, reset edit mode, and return to login so the UI stays
    in sync with the new logged-out state.
  */
  function handleLogout() {
    logoutUser();
    setEditingEvent(null);
    navigate("/login");
  }

  return (
    <Navbar fixed="top" expand="md" className="app-navbar shadow-sm">
      <Container className="app-navbar-container">
        {/* <=== Brand Link ===> Clicking the brand returns the user to the main app flow. */}
        <Navbar.Brand
          as={NavLink}
          to={currentUser ? "/dashboard" : "/login"}
          className="app-brand"
          onClick={() => setEditingEvent(null)}
        >
          {/* A smaller logo file is used here so the navbar stays sharp and compact. */}
          <img
            src="/images/plan-with-mark-navbar-icon-256x256.png"
            alt="Plan with Mark logo"
            className="app-brand-logo"
          />

          {/* The text label helps identify the app even when the logo is small. */}
          <span className="app-brand-text">Plan with Mark</span>
        </Navbar.Brand>

        {/* <=== Mobile Toggle ===> Bootstrap uses this to open and close the small-screen menu. */}
        <Navbar.Toggle
          aria-controls="app-navbar-links"
          className="app-navbar-toggle"
        />

        <Navbar.Collapse id="app-navbar-links">
          <div className="app-navbar-links-wrapper ms-auto">
            {!currentUser ? (
              <>
                {/* Logged-out users need a direct path back to the login page. */}
                <NavLink
                  to="/login"
                  end
                  className={({ isActive }) =>
                    isActive
                      ? "app-navbar-link app-navbar-link-active"
                      : "app-navbar-link"
                  }
                >
                  Login
                </NavLink>

                {/* Registration is only useful before a user has signed in. */}
                <NavLink
                  to="/register"
                  end
                  className={({ isActive }) =>
                    isActive
                      ? "app-navbar-link app-navbar-link-active"
                      : "app-navbar-link"
                  }
                >
                  Register
                </NavLink>

                {/* Help stays available before login so new users can understand the app. */}
                <NavLink
                  to="/help"
                  end
                  className={({ isActive }) =>
                    isActive
                      ? "app-navbar-link app-navbar-link-active"
                      : "app-navbar-link"
                  }
                >
                  Help
                </NavLink>
              </>
            ) : (
              <>
                {/* Signed-in users use this to return to their event overview. */}
                <NavLink
                  to="/dashboard"
                  end
                  onClick={() => setEditingEvent(null)}
                  className={({ isActive }) =>
                    isActive
                      ? "app-navbar-link app-navbar-link-active"
                      : "app-navbar-link"
                  }
                >
                  Dashboard
                </NavLink>

                {/* This link opens the shared event form in add mode. */}
                <NavLink
                  to="/add-event"
                  end
                  onClick={() => setEditingEvent(null)}
                  className={({ isActive }) =>
                    isActive
                      ? "app-navbar-link app-navbar-link-active"
                      : "app-navbar-link"
                  }
                >
                  Add Event
                </NavLink>

                {/* Logged-in users can still open help while working in the app. */}
                <NavLink
                  to="/help"
                  end
                  className={({ isActive }) =>
                    isActive
                      ? "app-navbar-link app-navbar-link-active"
                      : "app-navbar-link"
                  }
                >
                  Help
                </NavLink>

                {/* Logout stays a button because it performs an action, not navigation */}
                <Button
                  variant="light"
                  className="app-logout-btn"
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </>
            )}
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}