import Button from './Button.jsx';

// The three states of a page that loads data. `request` is what useApi returned.
// <Loadable request={events} name="events">{(data) => …}</Loadable>
export default function Loadable({ request, name, children }) {
  if (request.loading) return <p className="text-sm text-muted">Loading {name}…</p>;
  if (request.error) {
    return (
      <div role="alert" className="flex flex-col items-start gap-2">
        <p className="text-sm text-danger">
          We couldn’t load the {name}. {request.error}
        </p>
        <Button variant="secondary" onClick={request.reload}>
          Try again
        </Button>
      </div>
    );
  }
  return children(request.data);
}
