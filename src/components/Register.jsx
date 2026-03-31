/*
  This file renders the registration page.
  It validates account details, checks password requirements live,
  and saves a new user only when the form is fully valid.
*/
import { useState } from "react";
import { useAppContext } from "../context/AppContext";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import {
  Alert,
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
  These helper components keep the form JSX cleaner while making the password
  visibility button easier to understand.
*/
function EyeOpenIcon() {
  return (
    <svg
      className="app-eye-icon"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

/*
  This icon appears when the password is visible so the button reflects the
  current state clearly.
*/
function EyeClosedIcon() {
  return (
    <svg
      className="app-eye-icon"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.88 5.09A10.94 10.94 0 0 1 12 5c6.5 0 10 7 10 7a17.56 17.56 0 0 1-4.24 5.27" />
      <path d="M6.61 6.61A17.28 17.28 0 0 0 2 12s3.5 7 10 7a10.93 10.93 0 0 0 5.39-1.39" />
    </svg>
  );
}

/*
  <=== Register Component ===>
  This page combines Formik validation, password guidance, and account creation.
*/
export default function Register() {
  /*
    <=== Registration Data ===>
    registerUser attempts to save a new account.
    users is also read here so the username can be checked live before submit.
  */
  const { registerUser, users } = useAppContext();

  // navigate sends the user back to login after successful registration.
  const navigate = useNavigate();

  // message briefly confirms success before the redirect happens.
  const [message, setMessage] = useState("");

  // showPassword controls the password input type for easier checking.
  const [showPassword, setShowPassword] = useState(false);

  /*
    <=== Password Rules Helper ===>
    Return a checklist object instead of one long message.
    This makes it easy to show live rule-by-rule feedback in the UI.
  */
  /*
    Check each password rule separately so the page can display which rules are
    already met and which still need work.
  */
  function getPasswordChecks(passwordValue) {
    return {
      length: passwordValue.length >= 8,
      lowercase: /[a-z]/.test(passwordValue),
      uppercase: /[A-Z]/.test(passwordValue),
      number: /[0-9]/.test(passwordValue),
      specialCharacter: /[!@#$%^&*]/.test(passwordValue)
    };
  }

  /*
    <=== Formik Setup ===>
    Formik manages form values and validation.
    Username uniqueness is checked here as well so the user gets immediate,
    field-level feedback instead of waiting until submit.
  */
  const formik = useFormik({
    initialValues: {
      firstName: "",
      surname: "",
      email: "",
      username: "",
      password: ""
    },

    validate: (values) => {
      const errors = {};
      const trimmedUsername = values.username.trim();
      const passwordChecks = getPasswordChecks(values.password);

      if (!values.firstName.trim()) {
        errors.firstName = "First name is required.";
      } else if (values.firstName.trim().length > 15) {
        errors.firstName = "First name must not exceed 15 characters.";
      }

      if (!values.surname.trim()) {
        errors.surname = "Surname is required.";
      } else if (values.surname.trim().length > 20) {
        errors.surname = "Surname must not exceed 20 characters.";
      }

      if (!values.email.trim()) {
        errors.email = "Email address is required.";
      } else {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(values.email)) {
          errors.email = "Please enter a valid email address.";
        }
      }

      if (!trimmedUsername) {
        errors.username = "Username is required.";
      } else {
        const usernameExists = users.some(
          (user) =>
            user.username.trim().toLowerCase() ===
            trimmedUsername.toLowerCase()
        );

        if (usernameExists) {
          errors.username = "Username already taken";
        }
      }

      if (!values.password) {
        errors.password = "Password is required.";
      } else if (!Object.values(passwordChecks).every(Boolean)) {
        errors.password = "All password requirements must be met.";
      }

      return errors;
    },

    /*
      <=== Submit Logic ===>
      Build a clean user object, try to register it through context, and show a
      short success message before redirecting to the login page.
    */
    onSubmit: (values, { resetForm }) => {
      const newUser = {
        name: `${values.firstName.trim()} ${values.surname.trim()}`,
        email: values.email.trim(),
        username: values.username.trim(),
        password: values.password
      };

      const response = registerUser(newUser);

      if (!response.success) {
        if (response.field) {
          formik.setFieldError(response.field, response.message);
        }
        return;
      }

      setMessage(response.message);
      resetForm();

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    }
  });

  // Recalculate the checklist on every render so password feedback stays live.
  const passwordChecks = getPasswordChecks(formik.values.password);

  /*
    <=== Button State ===>
    The register button only becomes active when the form is complete,
    currently valid, and all password rules are satisfied.
  */
  const isRegisterButtonEnabled =
    formik.values.firstName.trim() !== "" &&
    formik.values.surname.trim() !== "" &&
    formik.values.email.trim() !== "" &&
    formik.values.username.trim() !== "" &&
    formik.values.password !== "" &&
    Object.values(passwordChecks).every(Boolean) &&
    Object.keys(formik.errors).length === 0;

  return (
    <Container>
      <Row className="justify-content-center">
        <Col xs={12} md={11} lg={9} xl={8}>
          <Card className="app-form-card shadow-sm border-0">
            <Card.Body className="p-4 p-md-5">
              <h2 className="app-page-title">Create an Account</h2>

              <p className="app-page-subtitle">
                Register to start managing your events.
              </p>

              {/* <=== Success Feedback ===> Briefly confirm that the account was created. */}
              {message && (
                <Alert variant="success" className="app-form-alert mb-4">
                  {message}
                </Alert>
              )}

              <Form onSubmit={formik.handleSubmit} noValidate>
                {/* <=== Personal Details ===> Collect basic identity information first. */}
                <div className="app-form-section">
                  <h3 className="app-form-section-title">Personal details</h3>

                  <Row className="g-3">
                    <Col xs={12} md={6}>
                      <Form.Group controlId="registerFirstName">
                        <Form.Label className="app-form-label">
                          First Name
                        </Form.Label>

                        <Form.Control
                          type="text"
                          name="firstName"
                          value={formik.values.firstName}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          isInvalid={
                            formik.touched.firstName &&
                            !!formik.errors.firstName
                          }
                          isValid={
                            formik.touched.firstName &&
                            !formik.errors.firstName &&
                            formik.values.firstName.trim() !== ""
                          }
                        />

                        <Form.Control.Feedback type="invalid">
                          {formik.errors.firstName}
                        </Form.Control.Feedback>

                        <Form.Control.Feedback type="valid">
                          Looks good.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>

                    <Col xs={12} md={6}>
                      <Form.Group controlId="registerSurname">
                        <Form.Label className="app-form-label">
                          Surname
                        </Form.Label>

                        <Form.Control
                          type="text"
                          name="surname"
                          value={formik.values.surname}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          isInvalid={
                            formik.touched.surname && !!formik.errors.surname
                          }
                          isValid={
                            formik.touched.surname &&
                            !formik.errors.surname &&
                            formik.values.surname.trim() !== ""
                          }
                        />

                        <Form.Control.Feedback type="invalid">
                          {formik.errors.surname}
                        </Form.Control.Feedback>

                        <Form.Control.Feedback type="valid">
                          Looks good.
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>

                  <Form.Group className="mt-4" controlId="registerEmail">
                    <Form.Label className="app-form-label">
                      Email address
                    </Form.Label>

                    <Form.Control
                      type="email"
                      name="email"
                      value={formik.values.email}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      isInvalid={formik.touched.email && !!formik.errors.email}
                      isValid={
                        formik.touched.email &&
                        !formik.errors.email &&
                        formik.values.email.trim() !== ""
                      }
                    />

                    <Form.Text className="app-field-hint">
                      We use this to store your account details.
                    </Form.Text>

                    <Form.Control.Feedback type="invalid">
                      {formik.errors.email}
                    </Form.Control.Feedback>

                    <Form.Control.Feedback type="valid">
                      Valid email address.
                    </Form.Control.Feedback>
                  </Form.Group>
                </div>

                {/* <=== Account Details ===> Collect the credentials needed for future login. */}
                <div className="app-form-section">
                  <h3 className="app-form-section-title">Account details</h3>

                  <Form.Group className="mb-4" controlId="registerUsername">
                    <Form.Label className="app-form-label">Username</Form.Label>

                    <Form.Control
                      type="text"
                      name="username"
                      value={formik.values.username}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      isInvalid={
                        formik.touched.username && !!formik.errors.username
                      }
                      isValid={
                        formik.touched.username &&
                        !formik.errors.username &&
                        formik.values.username.trim() !== ""
                      }
                    />

                    <Form.Text className="app-field-hint">
                      Pick a username you can easily remember.
                    </Form.Text>

                    <Form.Control.Feedback type="invalid">
                      {formik.errors.username}
                    </Form.Control.Feedback>

                    <Form.Control.Feedback type="valid">
                      Looks good.
                    </Form.Control.Feedback>
                  </Form.Group>

                  <Row className="g-4 align-items-start">
                    <Col xs={12} lg={7}>
                      <Form.Group controlId="registerPassword">
                        <Form.Label className="app-form-label">
                          Password
                        </Form.Label>

                        <InputGroup className="app-password-input-group">
                          <Form.Control
                            type={showPassword ? "text" : "password"}
                            name="password"
                            value={formik.values.password}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            isInvalid={
                              formik.touched.password &&
                              !!formik.errors.password
                            }
                            isValid={
                              formik.touched.password &&
                              !formik.errors.password &&
                              Object.values(passwordChecks).every(Boolean)
                            }
                          />

                          {/* Let the user view the password when needed */}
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
                            {formik.errors.password}
                          </Form.Control.Feedback>

                          <Form.Control.Feedback type="valid">
                            Password requirements met.
                          </Form.Control.Feedback>
                        </InputGroup>

                        <Form.Text className="app-field-hint">
                          All password rules below must be satisfied before you
                          can register.
                        </Form.Text>
                      </Form.Group>
                    </Col>

                    {/* Show the password checklist live while the user types */}
                    <Col xs={12} lg={5}>
                      <div className="app-password-rules">
                        <div
                          className={
                            passwordChecks.length
                              ? "app-password-rule app-password-rule-valid"
                              : "app-password-rule app-password-rule-invalid"
                          }
                        >
                          <span className="app-password-rule-dot">●</span>
                          <span>At least 8 characters</span>
                        </div>

                        <div
                          className={
                            passwordChecks.lowercase
                              ? "app-password-rule app-password-rule-valid"
                              : "app-password-rule app-password-rule-invalid"
                          }
                        >
                          <span className="app-password-rule-dot">●</span>
                          <span>One lowercase character</span>
                        </div>

                        <div
                          className={
                            passwordChecks.uppercase
                              ? "app-password-rule app-password-rule-valid"
                              : "app-password-rule app-password-rule-invalid"
                          }
                        >
                          <span className="app-password-rule-dot">●</span>
                          <span>One uppercase character</span>
                        </div>

                        <div
                          className={
                            passwordChecks.number
                              ? "app-password-rule app-password-rule-valid"
                              : "app-password-rule app-password-rule-invalid"
                          }
                        >
                          <span className="app-password-rule-dot">●</span>
                          <span>One number</span>
                        </div>

                        <div
                          className={
                            passwordChecks.specialCharacter
                              ? "app-password-rule app-password-rule-valid"
                              : "app-password-rule app-password-rule-invalid"
                          }
                        >
                          <span className="app-password-rule-dot">●</span>
                          <span>One special character</span>
                        </div>
                      </div>
                    </Col>
                  </Row>
                </div>

                {/* Disable registration until every field is genuinely valid */}
                <Button
                  type="submit"
                  className="w-100 app-primary-btn"
                  disabled={!isRegisterButtonEnabled}
                >
                  Register
                </Button>
              </Form>

              <p className="app-switch-text">
                Already have an account?{" "}
                <Link to="/login" className="app-text-link">
                  Login here
                </Link>
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}