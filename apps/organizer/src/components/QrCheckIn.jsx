import { useEffect, useRef, useState } from 'react';
import QrScanner from 'qr-scanner';
import Button from '@app/shared/components/Button';
import Field from '@app/shared/components/Field';
import Message from '@app/shared/components/Message';
import { api } from '@app/shared/lib/api';

const NO_CAMERA =
  'We couldn’t open the camera. Allow camera access, or check people in from the list below.';

// Checks people in with the QR code of their ticket: with the camera, or by entering its code.
export default function QrCheckIn({ eventId, onCheckedIn }) {
  const video = useRef(null);
  const lastCode = useRef(null);
  const [scanning, setScanning] = useState(false);
  const [code, setCode] = useState('');
  const [result, setResult] = useState({});

  async function checkIn(qrToken) {
    if (qrToken === lastCode.current) return; // the camera reads the same code many times a second
    lastCode.current = qrToken;
    try {
      const body = { qrToken };
      const ticket = await api(`/events/${eventId}/check-in`, { method: 'POST', body });
      setResult({
        tone: 'success',
        text: `${ticket.attendee.name} is checked in (${ticket.ticketType}).`,
      });
      onCheckedIn();
    } catch (err) {
      setResult({ tone: 'danger', text: err.message });
    }
  }

  // The scanner starts once, so it calls the newest checkIn through this ref.
  const onScan = useRef(checkIn);
  useEffect(() => {
    onScan.current = checkIn;
  });

  useEffect(() => {
    if (!scanning) return;
    lastCode.current = null;
    const scanner = new QrScanner(video.current, ({ data }) => onScan.current(data), {
      highlightScanRegion: true,
      returnDetailedScanResult: true,
    });
    scanner.start().catch(() => {
      setScanning(false);
      setResult({ tone: 'danger', text: NO_CAMERA });
    });
    return () => scanner.destroy();
  }, [scanning]);

  return (
    <div className="flex max-w-xl flex-col gap-4 rounded-lg border border-line bg-surface p-4">
      <h2 className="text-xl font-semibold">QR code check-in</h2>

      {scanning && (
        <div className="relative overflow-hidden rounded-lg">
          <video ref={video} className="aspect-video w-full bg-ink object-cover" />
        </div>
      )}
      <Message tone={result.tone}>{result.text}</Message>
      <Button className="self-start" onClick={() => setScanning(!scanning)}>
        {scanning ? 'Stop camera' : 'Scan with camera'}
      </Button>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          lastCode.current = null;
          checkIn(code.trim());
          setCode('');
        }}
        className="flex items-end gap-2"
      >
        <Field
          label="Or enter the ticket code"
          className="flex-1"
          placeholder="From a handheld scanner"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
        />
        <Button type="submit" variant="secondary">
          Check in
        </Button>
      </form>
    </div>
  );
}
