import { useRef } from "react";
import "./WeeklyEvents.css";

const weeklyEvents = [
  {
    id: 1,
    name: "Cairo Music Festival",
    date: "Friday, Dec 25 · 8:00 PM",
    venue: "New Cairo, Egypt",
    description:
      "Enjoy an unforgettable night of music and live performances."
  },
  {
    id: 2,
    name: "Egyptian Premier League",
    date: "Saturday, Dec 26 · 7:00 PM",
    venue: "Cairo International Stadium",
    description:
      "Experience the excitement of live football with fellow fans."
  }
];

function WeeklyEvents() {
  const sliderRef = useRef(null);

  function scrollEvents(direction) {
    sliderRef.current.scrollBy({
      left: direction * 550,
      behavior: "smooth"
    });
  }

  return (
    <section className="weekly-section">

      <div className="section-header">
        <h2>Happening this week</h2>

        <div className="slider-buttons">
          <button onClick={() => scrollEvents(-1)}>
            &#8249;
          </button>

          <button onClick={() => scrollEvents(1)}>
            &#8250;
          </button>
        </div>
      </div>

      <div className="weekly-container" ref={sliderRef}>

        {weeklyEvents.map((event) => (
          <div className="weekly-card" key={event.id}>

            <div className="weekly-image"></div>

            <div className="weekly-info">

              <h3>{event.name}</h3>

              <p className="weekly-date">
                {event.date}
              </p>

              <p className="weekly-venue">
                {event.venue}
              </p>

              <p className="weekly-description">
                {event.description}
              </p>

              <button className="view-event-btn">
                View event
              </button>

            </div>

          </div>
        ))}

      </div>

    </section>
  );
}

export default WeeklyEvents;