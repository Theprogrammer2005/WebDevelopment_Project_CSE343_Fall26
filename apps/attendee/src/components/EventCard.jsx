import { useRef } from "react";
import "./EventCard.css";

// Temporary event data
const EventCardEvents = [
  {
    id: 1,
    name: "Coldplay World Tour",
    date: "Dec 12",
    venue: "Cairo Stadium"
  },
  {
    id: 2,
    name: "Dancing Fountain",
    date: "Dec 15",
    venue: "New Cairo"
  },
  {
    id: 3,
    name: "Dragon Festival",
    date: "Dec 18",
    venue: "Cairo Festival City"
  },
  {
    id: 4,
    name: "Cairo Jazz Festival",
    date: "Dec 20",
    venue: "Zamalek"
  },
  {
    id: 5,
    name: "Slow Show",
    date: "Dec 22",
    venue: "New Capital"
  },
  {
    id: 6,
    name: "Spooky Festival",
    date: "Dec 25",
    venue: "Giza"
  }
];

function EventCard() {

  const sliderRef = useRef(null);

  // Scroll the event cards
  function scrollEventCard(direction) {
    sliderRef.current.scrollBy({
      left: direction * 300,
      behavior: "smooth"
    });
  }

  return (
    <section className="EventCard-section">

      {/* Section Header */}
      <div className="section-header">
        <h2>Trending</h2>

        <div className="slider-buttons">
          <button onClick={() => scrollEventCard(-1)}>
            &#8249;
          </button>

          <button onClick={() => scrollEventCard(1)}>
            &#8250;
          </button>
        </div>
      </div>

      {/* Events Container */}
      <div className="EventCard-container" ref={sliderRef}>

        {EventCardEvents.map((event) => (
          <div className="EventCard-card" key={event.id}>

            <div className="event-image"></div>

            <h3>{event.name}</h3>

            <p>{event.date} · {event.venue}</p>

          </div>
        ))}

      </div>

    </section>
  );
}

export default EventCard;