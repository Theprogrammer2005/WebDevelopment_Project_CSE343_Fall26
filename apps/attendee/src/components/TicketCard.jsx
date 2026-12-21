import Badge from '@app/shared/components/Badge';
import Card from '@app/shared/components/Card';
import Loadable from '@app/shared/components/Loadable';
import { useApi } from '@app/shared/lib/useApi';

const STATUS = {
  valid: { label: 'Valid', tone: 'success' },
  checked_in: { label: 'Checked in', tone: 'neutral' },
  cancelled: { label: 'Cancelled', tone: 'danger' },
};

function QrCode({ ticket }) {
  const request = useApi(`/tickets/${ticket._id}/qr`);
  return (
    <Loadable request={request} name="QR code">
      {({ qrDataUrl }) => (
        <img
          src={qrDataUrl}
          alt={`QR code of a ${ticket.ticketType} ticket`}
          className="aspect-square w-full max-w-64 self-center"
        />
      )}
    </Loadable>
  );
}

export default function TicketCard({ ticket, number }) {
  const status = STATUS[ticket.status];
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold">{ticket.ticketType}</h3>
          <p className="text-sm text-muted">Ticket {number}</p>
        </div>
        <Badge tone={status.tone}>{status.label}</Badge>
      </div>
      {ticket.status === 'valid' && <QrCode ticket={ticket} />}
    </Card>
  );
}
