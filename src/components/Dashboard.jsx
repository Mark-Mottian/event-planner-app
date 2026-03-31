/*
  This file renders the main dashboard after login.
  It welcomes the user, shows their saved events in date order,
  and provides actions for adding, editing, and deleting events.
*/
import { useAppContext } from "../context/AppContext";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Card,
  Col,
  Container,
  Row
} from "react-bootstrap";

export default function Dashboard({ setEditingEvent }) {
  /*
    <=== Dashboard Data ===>
    currentUser is used for the welcome message.
    userEvents supplies only this user's events.
    deleteEvent removes an event from shared state.
  */
  const { currentUser, userEvents, deleteEvent } = useAppContext();
  const navigate = useNavigate();

  /*
    <=== Edit Navigation ===>
    Store the chosen event in shared app state first, then move to the form.
    This lets one form component handle both create and edit flows.
  */
  function handleEdit(eventItem) {
    setEditingEvent(eventItem);
    navigate("/add-event");
  }

  /*
    <=== Delete Flow ===>
    The confirmation step prevents accidental removal before the event is
    deleted from shared state.
  */
  function handleDelete(eventId) {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (shouldDelete) {
      deleteEvent(eventId);
    }
  }

  /*
    <=== Add Flow ===>
    Clear any old editing state before opening the form so it starts in add mode.
  */
  function handleAddNewEvent() {
    setEditingEvent(null);
    navigate("/add-event");
  }

  /*
    <=== Date Formatting ===>
    Convert the stored YYYY-MM-DD value into a friendlier label for the cards.
    Keeping this logic in one helper avoids repeating formatting code in JSX.
  */
  function formatEventDate(dateString) {
    const dateObject = new Date(dateString);

    return dateObject.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  /*
    <=== Description Preview ===>
    Event cards should stay compact, so long descriptions are shortened here.
    The original full text is still preserved in the saved event data.
  */
  function truncateDescription(descriptionText) {
    const maxLength = 80;

    if (descriptionText.length <= maxLength) {
      return descriptionText;
    }

    return `${descriptionText.slice(0, maxLength)}...`;
  }

  return (
    <Container>
      {/* <=== Welcome Card ===> Gives the page a clear starting point after login. */}
      <Card className="app-section-card shadow-sm border-0 mb-4">
        <Card.Body>
          <h2 className="app-page-title mb-2">
            Welcome, {currentUser?.name}!
          </h2>
          <p className="app-page-subtitle mb-0">
            Here are your upcoming events in an organised view.
          </p>
        </Card.Body>
      </Card>

      {/* <=== Events Section ===> Shows either an empty state or a grid of event cards. */}
      <Card className="app-section-card shadow-sm border-0">
        <Card.Body>
          <div className="app-events-header">
            <h3 className="app-section-title mb-0">Your Events</h3>

            <Button className="app-primary-btn" onClick={handleAddNewEvent}>
              Add New Event
            </Button>
          </div>

          {userEvents.length === 0 ? (
            <div className="app-empty-state">
              <div className="app-empty-state-icon">📅</div>
              <h4 className="app-empty-state-title">No events yet</h4>
              <p className="app-empty-state-text">
                Your dashboard is empty right now. Add your first event to get
                started.
              </p>

              <Button className="app-primary-btn" onClick={handleAddNewEvent}>
                Add Your First Event
              </Button>
            </div>
          ) : (
            <Row className="g-4">
              {userEvents.map((eventItem) => (
                <Col xs={12} md={6} xl={4} key={eventItem.id}>
                  <Card className="app-event-card h-100">
                    <Card.Body className="d-flex flex-column">
                      {/* The title is the main identifier for the event card. */}
                      <Card.Title className="app-event-title">
                        {eventItem.name}
                      </Card.Title>

                      {/* Group date and time together because users scan them as one detail. */}
                      <p className="app-event-meta">
                        <span className="app-event-icon">📅</span>
                        {formatEventDate(eventItem.date)}
                        <span className="app-event-separator">•</span>
                        <span className="app-event-icon">🕒</span>
                        {eventItem.time}
                      </p>

                      {/* Keep location on its own line so the card is easier to read. */}
                      <p className="app-event-location">
                        <span className="app-event-icon">📍</span>
                        {eventItem.location}
                      </p>

                      {/* This divider separates event facts from the description preview. */}
                      <div className="app-event-divider"></div>

                      {/* Show a short preview instead of the full description to reduce clutter. */}
                      <p className="app-event-description">
                        {truncateDescription(eventItem.description)}
                      </p>

                      {/* mt-auto pushes the actions to the bottom so all cards stay aligned. */}
                      <div className="app-event-actions mt-auto">
                        <Button
                          variant="light"
                          className="app-card-btn app-card-btn-edit"
                          onClick={() => handleEdit(eventItem)}
                        >
                          Edit
                        </Button>

                        <Button
                          variant="light"
                          className="app-card-btn app-card-btn-delete"
                          onClick={() => handleDelete(eventItem.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}
