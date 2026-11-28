export default function OrganizerCard({ organizer }) {
  return (
    <div className="rounded-xl border border-slate-200 p-4 shadow-sm">
      <img
        src={organizer.avatar}
        alt={organizer.name}
        className="h-16 w-16 rounded-full object-cover"
      />
      <h3 className="mt-3 text-lg font-semibold">{organizer.name}</h3>
      <p className="text-sm text-slate-600">{organizer.role}</p>
      {organizer.email && (
        <a
          href={`mailto:${organizer.email}`}
          className="mt-2 inline-block text-sm text-blue-600 hover:underline"
        >
          Contact
        </a>
      )}
    </div>
  );
}