import "./EventList.css";

function EventList({ title, events, seeAllText }) {
  return (
    <section className="event-list-section">

      <div className="event-list-header">
        <h2>{title}</h2>

        <a href="#">
          {seeAllText}
        </a>
      </div>

      <div className="event-list">

        {events.map((event) => (
          <div className="event-row" key={event.id}>

            <div className="event-thumbnail"></div>

            <div className="event-details">
              <h3>{event.name}</h3>
              <p>{event.venue}</p>
            </div>

            <div className="event-date">
              {event.date}
            </div>

            <button className="tickets-btn">
              Tickets
            </button>

          </div>
        ))}

      </div>

    </section>
  );
}

export default EventList;