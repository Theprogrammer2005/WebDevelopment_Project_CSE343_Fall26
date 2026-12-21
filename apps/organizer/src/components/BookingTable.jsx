import Badge from '@app/shared/components/Badge';
import Cell from '@app/shared/components/Cell';
import Table from '@app/shared/components/Table';
import { formatDateTime, formatPrice } from '@app/shared/lib/format';

const COLUMNS = [
  { label: 'Booked by' },
  { label: 'Tickets' },
  { label: 'Booked on' },
  { label: 'Status' },
  { label: 'Total', align: 'right' },
];

export default function BookingTable({ bookings }) {
  return (
    <Table columns={COLUMNS}>
      {bookings.map((booking) => (
        <tr key={booking._id}>
          <Cell>
            <div className="font-medium">{booking.attendee.name}</div>
            <div className="text-muted">{booking.attendee.email}</div>
          </Cell>
          <Cell>
            {booking.items.map((item) => (
              <div key={item.ticketTypeId} className="whitespace-nowrap">
                {item.quantity} × {item.name}
              </div>
            ))}
          </Cell>
          <Cell>
            <span className="whitespace-nowrap">{formatDateTime(booking.createdAt)}</span>
          </Cell>
          <Cell>
            {booking.status === 'confirmed' ? (
              <Badge tone="success">Confirmed</Badge>
            ) : (
              <Badge>Cancelled</Badge>
            )}
          </Cell>
          <Cell align="right">{formatPrice(booking.total)}</Cell>
        </tr>
      ))}
    </Table>
  );
}
