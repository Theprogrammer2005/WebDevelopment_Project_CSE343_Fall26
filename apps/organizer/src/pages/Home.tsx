import { useState } from 'react';
import EventDetails from '../components/EventDetails'; 

export default function Home() {
 
  const [events, setEvents]= useState([{ id: "1", title: "Tech Conference 2026", genre: "Technology",price: 100, date: "1/12/2026", tickets: 150 }]);

  const deleteEvent = function(id: string):void{
    setEvents(events.filter((event) => event.id != id))

  }

  const editEvent = function():void{


  }
  const addEvent = function():void{


  }
  return (
    <div style={{gap:'20px', fontWeight:"bold"}}>
      <h1>My Events Dashboard</h1>
      <button style={{backgroundColor:"green"}} onClick={addEvent}>Add Event</button>
      <div style={{ display: 'flex', gap: '20px'}}>
        {events.map((event) => (
        <EventDetails
          key={event.id}
          title={event.title} 
          genre = {event.genre}
          price = {event.price}
          date={event.date} 
          tickets={event.tickets}
          onDelete={() => deleteEvent(event.id)}
          onEdit={editEvent}
        
    />
        ))}
      </div>
    </div>
  );
}