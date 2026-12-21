# Database schema

MongoDB, with one Mongoose model per box in `server/src/models/`. GitHub draws the diagram below.

```mermaid
erDiagram
    USER ||--o{ EVENT : "organizes"
    USER ||--o{ BOOKING : "makes"
    EVENT ||--|{ TICKET_TYPE : "contains"
    EVENT ||--o{ BOOKING : "receives"
    BOOKING ||--|{ TICKET : "has one per seat"
    USER ||--o{ RATING : "gives"
    EVENT ||--o{ RATING : "gets"
    USER ||--o{ COMMENT : "writes"
    EVENT ||--o{ COMMENT : "gets"
    USER ||--o{ FLAG : "reports or is reported"
    EVENT ||--o{ FLAG : "is about"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash "bcrypt, never returned"
        string role "organizer or attendee"
    }
    EVENT {
        ObjectId _id PK
        ObjectId organizer FK
        string title
        string description
        string category
        date dateTime
        string venue
        string image "URL, optional"
        string status "published or cancelled"
    }
    TICKET_TYPE {
        ObjectId _id PK
        string name
        number price "EGP"
        number quantity "tickets for sale in total"
        number remaining "tickets left"
    }
    BOOKING {
        ObjectId _id PK
        ObjectId attendee FK
        ObjectId event FK
        array items "ticketTypeId, name, price, quantity"
        number total
        string status "confirmed or cancelled"
    }
    TICKET {
        ObjectId _id PK
        ObjectId booking FK
        ObjectId event FK
        ObjectId attendee FK
        string ticketType
        string qrToken UK "random, shown as a QR code"
        string status "valid, checked_in or cancelled"
        date checkedInAt
        ObjectId checkedInBy FK
    }
    RATING {
        ObjectId _id PK
        ObjectId event FK
        ObjectId attendee FK
        number rating "1 to 5"
    }
    COMMENT {
        ObjectId _id PK
        ObjectId event FK
        ObjectId attendee FK
        string text
    }
    FLAG {
        ObjectId _id PK
        ObjectId reporter FK
        string reporterRole
        ObjectId targetUser FK
        ObjectId event FK
        string reason
        string details
    }
```

Every collection also has `createdAt` and `updatedAt`.

## Why it looks like this

**Ticket types are stored inside the event, not in their own collection.** MongoDB changes one document at a time, all or nothing. With the counters inside the event, one update can check and take seats of several types together.

**`remaining` is stored instead of counting bookings.** Counting first and booking after leaves a gap in which two people can both see the last ticket.

**Bookings copy the ticket name and price.** If the organizer changes a price later, old bookings still show what was paid.

**There is one ticket per seat.** Each seat has its own QR code and is checked in once.

## The capacity rule

We never sell more tickets than the organizer defined, even when many people book the last ones at the same moment. `takeSeats` in [`server/src/services/bookings.js`](../server/src/services/bookings.js) does this in one operation:

1. The **filter** only matches the event if every chosen ticket type has enough `remaining`.
2. The **update** subtracts the chosen quantities.

MongoDB runs updates to the same document one after the other. When two people want the last ticket, the first update takes it. The second no longer matches the filter, so nothing changes and that person gets "Not enough tickets left".

- If saving the booking fails after that, the seats are given back.
- Cancelling changes the booking from `confirmed` to `cancelled` in one operation, so pressing the button twice returns the seats once.
- Each booking also raises the event's version number (`__v`). An organizer who saves an edit at the same moment gets "This event changed" instead of overwriting the new count.

`server/test/bookings.test.js` proves it: 20 people book 5 tickets at the same time, and exactly 5 succeed.

## Unique indexes

| Collection | Unique fields                     | Rule it enforces                      |
| ---------- | --------------------------------- | ------------------------------------- |
| users      | `email`                           | One account per email                 |
| tickets    | `qrToken`                         | Every ticket has its own code         |
| ratings    | `event`, `attendee`               | One rating per person per event       |
| flags      | `reporter`, `targetUser`, `event` | One flag per person, target and event |
