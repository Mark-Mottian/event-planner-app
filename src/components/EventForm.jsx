/*
  This file renders the add/edit event form.
  It uses one Formik form for both creating a new event and updating an
  existing one, which keeps the user flow and code structure consistent.
*/
import { useState } from "react";
import { useAppContext } from "../context/AppContext";
import { useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Button,
  Card,
  Col,
  Container,
  Form,
  Row
} from "react-bootstrap";

/*
  <=== Event Form Component ===>
  editingEvent tells the form whether it should load existing values.
  setEditingEvent is used to clear edit mode when the user saves or cancels.
*/
export default function EventForm({
  editingEvent,
  setEditingEvent
}) {
  /*
    <=== Shared Event Actions ===>
    addEvent creates a new event.
    updateEvent replaces an existing event with edited values.
  */
  const { addEvent, updateEvent } = useAppContext();

  // navigate returns the user to the dashboard after saving or cancelling.
  const navigate = useNavigate();

  // message stores short feedback so the user can see that the action worked.
  const [message, setMessage] = useState("");

  /*
    <=== Formik Setup ===>
    One form handles both add mode and edit mode.
    enableReinitialize matters because Formik must reload the inputs whenever
    a different event is chosen for editing.
  */
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: editingEvent ? editingEvent.name : "",
      date: editingEvent ? editingEvent.date : "",
      time: editingEvent ? editingEvent.time : "",
      description: editingEvent ? editingEvent.description : "",
      location: editingEvent ? editingEvent.location : ""
    },

    /*
      Validate each required field before save.
      Trimmed checks stop inputs containing only spaces from being accepted.
    */
    validate: (values) => {
      const errors = {};

      if (!values.name.trim()) {
        errors.name = "Event name is required.";
      }

      if (!values.date.trim()) {
        errors.date = "Date is required.";
      }

      if (!values.time.trim()) {
        errors.time = "Time is required.";
      }

      if (!values.description.trim()) {
        errors.description = "Description is required.";
      }

      if (!values.location.trim()) {
        errors.location = "Location is required.";
      }

      return errors;
    },

    /*
      <=== Submit Logic ===>
      Clean the values first, then either update the selected event or create a
      new one. Using one submit path keeps both flows consistent.
    */
    onSubmit: (values, { resetForm }) => {
      // Clean text fields first so extra spaces are not saved.
      const cleanedValues = {
        name: values.name.trim(),
        date: values.date,
        time: values.time,
        description: values.description.trim(),
        location: values.location.trim()
      };

      // If an event already exists, update it. Otherwise, create a new one.
      if (editingEvent) {
        updateEvent({
          ...editingEvent,
          ...cleanedValues
        });

        setMessage("Event updated successfully.");
      } else {
        addEvent(cleanedValues);
        setMessage("Event added successfully.");
      }

      // Clear edit mode so the next visit to the form starts fresh.
      setEditingEvent(null);
      resetForm();

      /*
        A short delay lets the success message appear before the page changes.
        This gives feedback without needing a separate confirmation page.
      */
      setTimeout(() => {
        setMessage("");
        navigate("/dashboard");
      }, 900);
    }
  });

  /*
    <=== Cancel Logic ===>
    Cancel clears temporary feedback, exits edit mode, and returns the user to
    the dashboard without saving any changes.
  */
  function handleCancel() {
    setMessage("");
    setEditingEvent(null);
    navigate("/dashboard");
  }

  /*
    <=== Save Button State ===>
    The button stays disabled until the form is complete and currently valid.
    This prevents incomplete submissions and gives clearer feedback.
  */
  const isFormComplete =
    formik.values.name.trim() !== "" &&
    formik.values.date.trim() !== "" &&
    formik.values.time.trim() !== "" &&
    formik.values.description.trim() !== "" &&
    formik.values.location.trim() !== "" &&
    Object.keys(formik.errors).length === 0;

  return (
    <Container>
      <Row className="justify-content-center">
        <Col xs={12} md={11} lg={8} xl={7}>
          <Card className="app-form-card shadow-sm border-0">
            <Card.Body className="p-4 p-md-5">
              <h2 className="app-page-title">
                {editingEvent ? "Edit Event" : "Add Event"}
              </h2>

              <p className="app-page-subtitle">
                Enter your event details below and save your changes.
              </p>

              {/* <=== Success Feedback ===> Show confirmation after saving. */}
              {message && (
                <Alert variant="success" className="app-form-alert mb-4">
                  {message}
                </Alert>
              )}

              <Form onSubmit={formik.handleSubmit} noValidate>
                {/* <=== Event Name ===> This becomes the main label on the dashboard. */}
                <Form.Group className="mb-4" controlId="eventName">
                  <Form.Label className="app-form-label">Event name</Form.Label>

                  <Form.Control
                    type="text"
                    name="name"
                    value={formik.values.name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    isInvalid={formik.touched.name && !!formik.errors.name}
                    isValid={
                      formik.touched.name &&
                      !formik.errors.name &&
                      formik.values.name.trim() !== ""
                    }
                  />

                  <Form.Text className="app-field-hint">
                    Keep the title short and easy to scan.
                  </Form.Text>

                  <Form.Control.Feedback type="invalid">
                    {formik.errors.name}
                  </Form.Control.Feedback>

                  <Form.Control.Feedback type="valid">
                    Looks good.
                  </Form.Control.Feedback>
                </Form.Group>

                {/* <=== Date and Time ===> These fields are grouped because users choose them together. */}
                <Row>
                  <Col xs={12} md={6}>
                    <Form.Group className="mb-4" controlId="eventDate">
                      <Form.Label className="app-form-label">Date</Form.Label>

                      <Form.Control
                        type="date"
                        name="date"
                        value={formik.values.date}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        isInvalid={formik.touched.date && !!formik.errors.date}
                        isValid={
                          formik.touched.date &&
                          !formik.errors.date &&
                          formik.values.date.trim() !== ""
                        }
                      />

                      <Form.Text className="app-field-hint">
                        Use the calendar picker. The date format uses
                        year/month/day.
                      </Form.Text>

                      <Form.Control.Feedback type="invalid">
                        {formik.errors.date}
                      </Form.Control.Feedback>

                      <Form.Control.Feedback type="valid">
                        Date selected.
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>

                  <Col xs={12} md={6}>
                    <Form.Group className="mb-4" controlId="eventTime">
                      <Form.Label className="app-form-label">Time</Form.Label>

                      <Form.Control
                        type="time"
                        name="time"
                        value={formik.values.time}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        isInvalid={formik.touched.time && !!formik.errors.time}
                        isValid={
                          formik.touched.time &&
                          !formik.errors.time &&
                          formik.values.time.trim() !== ""
                        }
                      />

                      <Form.Text className="app-field-hint">
                        Select the event start time.
                      </Form.Text>

                      <Form.Control.Feedback type="invalid">
                        {formik.errors.time}
                      </Form.Control.Feedback>

                      <Form.Control.Feedback type="valid">
                        Time selected.
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                </Row>

                {/* <=== Location ===> Store where the event takes place. */}
                <Form.Group className="mb-4" controlId="eventLocation">
                  <Form.Label className="app-form-label">Location</Form.Label>

                  <Form.Control
                    type="text"
                    name="location"
                    value={formik.values.location}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    isInvalid={
                      formik.touched.location && !!formik.errors.location
                    }
                    isValid={
                      formik.touched.location &&
                      !formik.errors.location &&
                      formik.values.location.trim() !== ""
                    }
                  />

                  <Form.Text className="app-field-hint">
                    Include the venue, city, or meeting place.
                  </Form.Text>

                  <Form.Control.Feedback type="invalid">
                    {formik.errors.location}
                  </Form.Control.Feedback>

                  <Form.Control.Feedback type="valid">
                    Looks good.
                  </Form.Control.Feedback>
                </Form.Group>

                {/* <=== Description ===> Save the main details the user wants to remember. */}
                <Form.Group className="mb-4" controlId="eventDescription">
                  <Form.Label className="app-form-label">
                    Event description
                  </Form.Label>

                  <Form.Control
                    as="textarea"
                    rows={4}
                    name="description"
                    value={formik.values.description}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    isInvalid={
                      formik.touched.description &&
                      !!formik.errors.description
                    }
                    isValid={
                      formik.touched.description &&
                      !formik.errors.description &&
                      formik.values.description.trim() !== ""
                    }
                  />

                  <Form.Text className="app-field-hint">
                    Add short details that will help you recognise the event.
                  </Form.Text>

                  <Form.Control.Feedback type="invalid">
                    {formik.errors.description}
                  </Form.Control.Feedback>

                  <Form.Control.Feedback type="valid">
                    Looks good.
                  </Form.Control.Feedback>
                </Form.Group>

                {/* Save and cancel buttons */}
                <div className="app-form-actions">
                  <Button
                    type="submit"
                    className="app-primary-btn app-form-action-btn"
                    disabled={!isFormComplete}
                  >
                    {editingEvent ? "Update Event" : "Save Event"}
                  </Button>

                  <Button
                    type="button"
                    variant="light"
                    className="app-secondary-action-btn app-form-action-btn"
                    onClick={handleCancel}
                  >
                    Cancel
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}