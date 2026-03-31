/*
  This file creates the shared app context.
  It stores users, login state, and events in one place so every page can read
  or update the same data without passing props through many components.
*/
import { createContext, useContext, useEffect, useState } from "react";

/*
  <=== Context Creation ===>
  The context object is the shared container used by the provider and custom hook.
*/
const AppContext = createContext();

export function AppProvider({ children }) {
  /*
    <=== Persistent State ===>
    Each state value loads from localStorage first so the app can remember
    users, login state, and events after a page refresh.
  */
  const [users, setUsers] = useState(() => {
    const savedUsers = localStorage.getItem("users");
    return savedUsers ? JSON.parse(savedUsers) : [];
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const savedCurrentUser = localStorage.getItem("currentUser");
    return savedCurrentUser ? JSON.parse(savedCurrentUser) : null;
  });

  const [events, setEvents] = useState(() => {
    const savedEvents = localStorage.getItem("events");
    return savedEvents ? JSON.parse(savedEvents) : [];
  });

  /*
    <=== localStorage Sync ===>
    These effects keep browser storage in step with React state.
    This is what makes the data survive refreshes and browser restarts.
  */
  useEffect(() => {
    localStorage.setItem("users", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem("events", JSON.stringify(events));
  }, [events]);

  /*
    <=== User Registration ===>
    This function checks that both email and username are unique before saving.
    It returns a field name with the error so the register form can place the
    message under the correct input instead of showing a vague general error.
  */
  function registerUser(newUser) {
    const normalisedEmail = newUser.email.trim().toLowerCase();
    const normalisedUsername = newUser.username.trim().toLowerCase();

    const emailExists = users.some(
      (user) => user.email.trim().toLowerCase() === normalisedEmail
    );

    const usernameExists = users.some(
      (user) => user.username.trim().toLowerCase() === normalisedUsername
    );

    if (emailExists) {
      return {
        success: false,
        field: "email",
        message: "Email already exists."
      };
    }

    if (usernameExists) {
      return {
        success: false,
        field: "username",
        message: "Username already taken"
      };
    }

    setUsers([...users, newUser]);

    return {
      success: true,
      message: "Registration successful. You can now log in."
    };
  }

  /*
    <=== User Login ===>
    Login is checked in two steps: first the username, then the password.
    This allows the login page to show a precise message under the correct field,
    which is clearer for the user and easier to debug.
  */
  function loginUser(username, password) {
    const trimmedUsername = username.trim();

    const matchedUser = users.find(
      (user) => user.username === trimmedUsername
    );

    if (!matchedUser) {
      return {
        success: false,
        field: "username",
        message: "Username not found"
      };
    }

    if (matchedUser.password !== password) {
      return {
        success: false,
        field: "password",
        message: "Incorrect password"
      };
    }

    // Save the matched user so protected routes know someone is logged in.
    setCurrentUser(matchedUser);

    return {
      success: true,
      message: "Login successful."
    };
  }

  /*
    <=== Logout ===>
    Clearing currentUser is enough to log the user out because the rest of the
    app already uses that value to control navigation and protected pages.
  */
  function logoutUser() {
    setCurrentUser(null);
  }

  /*
    <=== Event Creation ===>
    A new event gets a unique id and the current user's username as its owner.
    The ownerUsername link is what keeps each user's events separate.
  */
  function addEvent(eventData) {
    const newEvent = {
      ...eventData,
      id: Date.now(),
      ownerUsername: currentUser.username
    };

    setEvents([...events, newEvent]);
  }

  /*
    <=== Event Editing ===>
    map creates a new array and only replaces the matching event.
    This keeps state updates predictable and avoids mutating the old array.
  */
  function updateEvent(updatedEvent) {
    setEvents(
      events.map((event) =>
        event.id === updatedEvent.id ? updatedEvent : event
      )
    );
  }

  /*
    <=== Event Deletion ===>
    filter removes the chosen event by id and keeps every other event unchanged.
  */
  function deleteEvent(eventId) {
    setEvents(events.filter((event) => event.id !== eventId));
  }

  /*
    <=== Current User Events ===>
    This derived value shows only the logged-in user's events and sorts them by
    combined date and time so the dashboard always appears in event order.
  */
  const userEvents = currentUser
    ? events
        .filter((event) => event.ownerUsername === currentUser.username)
        .sort((a, b) => {
          const firstDate = new Date(`${a.date}T${a.time}`);
          const secondDate = new Date(`${b.date}T${b.time}`);
          return firstDate - secondDate;
        })
    : [];

  return (
    <AppContext.Provider
      value={{
        users,
        currentUser,
        events,
        userEvents,
        registerUser,
        loginUser,
        logoutUser,
        addEvent,
        updateEvent,
        deleteEvent
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

/*
  <=== Custom Hook ===>
  This small wrapper makes context access cleaner inside components and avoids
  repeating useContext(AppContext) throughout the project.
*/
export function useAppContext() {
  return useContext(AppContext);
}
