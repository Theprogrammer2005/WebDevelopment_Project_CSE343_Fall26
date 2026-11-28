// Props: title (string), genre (string), price (number), date (string), tickets (number),
// onEdit and onDelete (functions called when the buttons are clicked)
export default function EventDetails({title, genre,price, date, tickets, onEdit, onDelete}){
return (
        <div>
            <h2 style={{fontWeight:"bold"}}>{title}</h2>
            <p>Genre: {genre}</p>
            <p>Price: {price}</p>
            <p>Date: {date}</p>
            <p>TIckets left: {tickets}</p>
            <button style={{backgroundColor:"yellow"}} onClick={onEdit}>Edit</button>
            <button style={{backgroundColor:"red"}} onClick={onDelete}>Delete</button>
        </div>
    )

}