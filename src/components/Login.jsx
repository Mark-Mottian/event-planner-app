/*
  This file renders the login page.
  It validates the basic form fields, attempts login through shared context,
  and shows precise field-level errors when login fails.
*/
import { useState } from "react";
import { useAppContext } from "../context/AppContext";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import {
  Button,
  Card,
  Col,
  Container,
  Form,
  InputGroup,
  Row
} from "react-bootstrap";

/*
  <=== Password Toggle Icons ===>
  These helper components keep the main form JSX cleaner while making the
  show/hide password button easier to understand.
*/

/* 
  <=== EyeOpenIcon Component ===>
  This component renders an "open eye" SVG icon.
  It is typically used in password fields to indicate "show password" functionality.
  Using SVG ensures the icon is scalable, lightweight, and easily styled.
*/

function EyeOpenIcon() {
  return (
    // SVG container that defines the icon
    <svg
      className="app-eye-icon" 
      // Class used to control size, color, and positioning via CSS

      xmlns="http://www.w3.org/2000/svg"
      // Required XML namespace for SVGs to render correctly in browsers

      viewBox="0 0 24 24"
      // Defines the coordinate system (24x24 grid), allowing consistent scaling

      fill="none"
      // Prevents the shapes from being filled (outline-only icon)

      stroke="currentColor"
      // Inherits the current text color, allowing flexible theming (e.g. dark mode)

      strokeWidth="2"
      // Sets the thickness of the icon lines for visibility and clarity

      strokeLinecap="round"
      // Rounds the ends of lines to create a smoother, more polished look

      strokeLinejoin="round"
      // Rounds the corners where lines meet, improving visual quality

      aria-hidden="true"
      // Hides the icon from screen readers since it is decorative (not meaningful content)
    >
      {/* Outer eye shape */}
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      {/* 
        The "d" attribute contains path instructions that draw the eye outline.
        These coordinates are typically generated from design tools (e.g. Figma),
        and define the curved shape of the eye.
      */}

      {/* Inner pupil */}
      <circle cx="12" cy="12" r="3" />
      {/*
        Draws the circular pupil at the center of the eye.
        - cx: horizontal center (middle of 24)
        - cy: vertical center (middle of 24)
        - r: radius (size of the pupil)
      */}
    </svg>
  );
}

/*
  This icon appears when the password is visible so the button reflects the
  current state instead of feeling decorative.
*/

/* 
  <=== EyeClosedIcon Component ===>
  This component renders a "closed eye" (or hidden eye) SVG icon.
  It is typically used to indicate "hide password" functionality.
  The diagonal slash visually communicates that visibility is turned off.
*/
function EyeClosedIcon() {
  return (
    // SVG container that defines the icon
    <svg
      className="app-eye-icon"
      // Class used for consistent styling (size, color, spacing)

      xmlns="http://www.w3.org/2000/svg"
      // Required namespace to ensure proper SVG rendering in browsers

      viewBox="0 0 24 24"
      // Defines a 24x24 coordinate system for consistent scaling

      fill="none"
      // Ensures shapes are not filled, keeping the icon outline-based

      stroke="currentColor"
      // Inherits text color from parent, allowing dynamic theming

      strokeWidth="2"
      // Controls line thickness for visibility and consistency

      strokeLinecap="round"
      // Rounds line ends for smoother appearance

      strokeLinejoin="round"
      // Rounds corners where lines meet for a polished look

      aria-hidden="true"
      // Hides the icon from screen readers (decorative element)
    >
      {/* Diagonal slash across the eye */}
      <path d="M3 3l18 18" />
      {/*
        Draws a straight line from top-left to bottom-right.
        This is the key visual cue indicating "hidden" or "disabled visibility".
      */}

      {/* Distorted/partially visible pupil */}
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      {/*
        Represents a disrupted pupil shape.
        Instead of a full circle, this partial curve reinforces the "closed" effect.
      */}

      {/* Upper arc of the eye (partially visible) */}
      <path d="M9.88 5.09A10.94 10.94 0 0 1 12 5c6.5 0 10 7 10 7a17.56 17.56 0 0 1-4.24 5.27" />
      {/*
        Draws the top portion of the eye outline.
        Uses arc and curve commands to simulate the natural eye shape.
        Only partially drawn to match the "hidden" visual style.
      */}

      {/* Lower arc of the eye (partially visible) */}
      <path d="M6.61 6.61A17.28 17.28 0 0 0 2 12s3.5 7 10 7a10.93 10.93 0 0 0 5.39-1.39" />
      {/*
        Draws the bottom portion of the eye outline.
        Combined with the top arc, it forms a broken eye shape,
        reinforcing that the eye is "closed" or obscured.
      */}
    </svg>
  );
}

/*
  <=== Login Component ===>
  The page handles input state with Formik and authentication through context.
*/
export default function Login() {
  // loginUser checks the entered credentials against the saved users in context.
  const { loginUser } = useAppContext();

  // navigate sends the user to the dashboard once authentication succeeds.
  const navigate = useNavigate();

  // showPassword controls the input type so the user can reveal or hide the password.
  const [showPassword, setShowPassword] = useState(false);

  /*
    <=== Field-Specific Login Errors ===>
    Formik handles required fields, but loginFieldError stores account-specific
    messages such as an unknown username or incorrect password.
  */
  const [loginFieldError, setLoginFieldError] = useState({
    username: "",
    password: ""
  });

  /*
    <=== Formik Setup ===>
    Formik manages the input values and required-field validation.
    The real username and password check happens in onSubmit because it depends
    on saved user data, not just the current form values.
  */
  const formik = useFormik({
    initialValues: {
      username: "",
      password: ""
    },

    // Keep validation simple here: only empty fields are blocked before submit.
    validate: (values) => {
      const errors = {};

      if (!values.username.trim()) {
        errors.username = "Username is required.";
      }

      if (!values.password.trim()) {
        errors.password = "Password is required.";
      }

      return errors;
    },

    /*
      <=== Submit Logic ===>
      Clear any old login errors, then attempt authentication.
      The response includes both success state and the matching field name so
      feedback can appear under the correct input.
    */
    onSubmit: (values) => {
      setLoginFieldError({
        username: "",
        password: ""
      });

      const response = loginUser(values.username, values.password);

      if (response.success) {
        navigate("/dashboard");
        return;
      }

      if (response.field === "username") {
        setLoginFieldError({
          username: response.message,
          password: ""
        });
      }

      if (response.field === "password") {
        setLoginFieldError({
          username: "",
          password: response.message
        });
      }
    }
  });

  /*
    <=== Username Change Handler ===>
    Remove the old username error as soon as the user edits the field again so
    the page does not keep showing stale feedback.
  */
  function handleUsernameChange(event) {
    if (loginFieldError.username) {
      setLoginFieldError((previousErrors) => ({
        ...previousErrors,
        username: ""
      }));
    }

    formik.handleChange(event);
  }

  /*
    <=== Password Change Handler ===>
    Remove the old password error during typing so the next login attempt starts
    with fresh feedback.
  */
  function handlePasswordChange(event) {
    if (loginFieldError.password) {
      setLoginFieldError((previousErrors) => ({
        ...previousErrors,
        password: ""
      }));
    }

    formik.handleChange(event);
  }

  return (
    <Container>
      <Row className="justify-content-center">
        <Col xs={12} lg={10} xl={9}>
          <Card className="app-form-card app-login-modal-card shadow-sm border-0">
            <Row className="g-0">
              <Col xs={12} md={6}>
                {/* <=== Brand Panel ===> This side introduces the app before sign-in. */}
                <div className="app-login-brand-panel">
                  <div className="app-login-brand-content">
                    <img
                      src="/images/plan-with-mark-optimized-main-logo-1000x1000.png"
                      alt="Plan with Mark logo"
                      className="app-login-panel-logo"
                    />

                    <h2 className="app-login-panel-title">Welcome</h2>

                    <p className="app-login-panel-text">
                      Organise your events, track important
                      dates and keep your plans in one place.
                    </p>
                  </div>
                </div>
              </Col>

              <Col xs={12} md={6}>
                {/* <=== Form Panel ===> Keep the sign-in controls separate from branding. */}
                <Card.Body className="app-login-form-panel p-4 p-md-5">
                  <h2 className="app-page-title">Login</h2>

                  <p className="app-page-subtitle">
                    Sign in to view and manage your events.
                  </p>

                  <Form onSubmit={formik.handleSubmit} noValidate>
                    {/* <=== Username Field ===> Accept the saved username for account lookup. */}
                    <Form.Group className="mb-4" controlId="loginUsername">
                      <Form.Label className="app-form-label">
                        Username
                      </Form.Label>

                      <Form.Control
                        type="text"
                        name="username"
                        value={formik.values.username}
                        onChange={handleUsernameChange}
                        onBlur={formik.handleBlur}
                        isInvalid={
                          (formik.touched.username &&
                            !!formik.errors.username) ||
                          !!loginFieldError.username
                        }
                        isValid={false}
                      />

                      <Form.Text className="app-field-hint">
                        Use the username you registered with.
                      </Form.Text>

                      <Form.Control.Feedback type="invalid">
                        {formik.errors.username || loginFieldError.username}
                      </Form.Control.Feedback>
                    </Form.Group>

                    {/* <=== Password Field ===> Use a toggle so the user can check what they typed. */}
                    <Form.Group className="mb-4" controlId="loginPassword">
                      <Form.Label className="app-form-label">
                        Password
                      </Form.Label>

                      <InputGroup className="app-password-input-group">
                        <Form.Control
                          type={showPassword ? "text" : "password"}
                          name="password"
                          value={formik.values.password}
                          onChange={handlePasswordChange}
                          onBlur={formik.handleBlur}
                          isInvalid={
                            (formik.touched.password &&
                              !!formik.errors.password) ||
                            !!loginFieldError.password
                          }
                          isValid={false}
                        />

                        {/* Let the user show or hide the password */}
                        <Button
                          type="button"
                          variant="light"
                          className="app-password-toggle-btn"
                          onClick={() => setShowPassword((previous) => !previous)}
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                        >
                          {showPassword ? <EyeClosedIcon /> : <EyeOpenIcon />}
                        </Button>

                        <Form.Control.Feedback type="invalid">
                          {formik.errors.password || loginFieldError.password}
                        </Form.Control.Feedback>
                      </InputGroup>

                      <Form.Text className="app-field-hint">
                        Enter the password for this account.
                      </Form.Text>
                    </Form.Group>

                    {/* Main login action */}
                    <Button type="submit" className="w-100 app-primary-btn">
                      Login
                    </Button>
                  </Form>

                  {/* Secondary navigation for users who still need an account */}
                  <p className="app-switch-text">
                    Need an account?{" "}
                    <Link to="/register" className="app-text-link">
                      Register here
                    </Link>
                  </p>
                </Card.Body>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}