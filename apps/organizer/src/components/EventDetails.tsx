
interface EventCardProperties{
    title : string;
    genre : string;
    price: number;
    date : string;
    tickets : number;
    onEdit: ()=> void;
    onDelete: ()=> void;
}

export default function EventDetails({title, genre,price, date, tickets, onEdit, onDelete}: EventCardProperties){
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