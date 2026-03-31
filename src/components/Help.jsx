/*
  This file renders the help page.
  It shows different instructions depending on whether the user is logged out or
  logged in so the guidance always matches the current part of the app.
*/
import { Accordion, Card, Container } from "react-bootstrap";
import { useAppContext } from "../context/AppContext";

/*
  <=== Help Component ===>
  The same page is reused before and after login, but the content changes based
  on currentUser so the instructions stay relevant.
*/
export default function Help() {
  // currentUser is only used to decide which version of the help content to show.
  const { currentUser } = useAppContext();

  return (
    <Container>
      <Card className="app-section-card shadow-sm border-0">
        <Card.Body>
          <h2 className="app-page-title">Help</h2>

          {/* <=== Logged-Out Help ===> Focus on login, registration, and basic navigation. */}
          {!currentUser ? (
            <>
              <p className="app-page-subtitle">
                This section explains how to navigate the page and how to
                register or log in.
              </p>

              {/* Accordions keep the page organised instead of showing every instruction at once. */}
              <Accordion defaultActiveKey="0" className="app-help-accordion">
                <Accordion.Item eventKey="0">
                  <Accordion.Header>How to navigate the page</Accordion.Header>
                  <Accordion.Body>
                    Use the navigation bar at the top of the page to move
                    between "Login", "Register" and "Help".
                  </Accordion.Body>
                </Accordion.Item>

                <Accordion.Item eventKey="1">
                  <Accordion.Header>How to register or log in</Accordion.Header>
                  <Accordion.Body>
                    To create an account, open the "Register" page and complete
                    the registration form. If you already have an account, go to
                    the "Login" page, enter your username and password, and click
                    the "Login" button.
                  </Accordion.Body>
                </Accordion.Item>
              </Accordion>
            </>
          ) : (
            <>
              <p className="app-page-subtitle">
                This section explains how to navigate the app and create/edit/delete/organise events.
              </p>

              {/* <=== Logged-In Help ===> Focus on navigating and managing events. */}
              <Accordion defaultActiveKey="0" className="app-help-accordion">
                <Accordion.Item eventKey="0">
                  <Accordion.Header>How to navigate the app</Accordion.Header>
                  <Accordion.Body>
                    Use the fixed navigation bar at the top of the page to move
                    between "Dashboard", "Add Event" and "Help".
                  </Accordion.Body>
                </Accordion.Item>

                <Accordion.Item eventKey="1">
                  <Accordion.Header>How to create an event</Accordion.Header>
                  <Accordion.Body>
                    Open the "Add Event" page. Fill in the event name, date, time,
                    description, and location, then save the event.
                  </Accordion.Body>
                </Accordion.Item>

                <Accordion.Item eventKey="2">
                  <Accordion.Header>How to edit or delete an event</Accordion.Header>
                  <Accordion.Body>
                    On the "Dashboard" page, each event has "Edit" and "Delete"
                    buttons. "Edit" allows you to update the event details, while
                    "Delete" removes the event completely.
                  </Accordion.Body>
                </Accordion.Item>

                <Accordion.Item eventKey="3">
                  <Accordion.Header>Tips for organising events</Accordion.Header>
                  <Accordion.Body>
                    Add clear event names, accurate times and detailed
                    locations so your schedule is easier to manage and
                    understand.
                  </Accordion.Body>
                </Accordion.Item>
              </Accordion>
            </>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}