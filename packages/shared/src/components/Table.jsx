// columns: [{ label: 'Name' }, { label: 'Total', align: 'right' }]. Put <tr> rows with <Cell>s inside.
export default function Table({ columns, children }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line">
      <table className="w-full text-left text-sm">
        <thead className="bg-surface-muted">
          <tr>
            {columns.map(({ label, align }) => (
              <th
                key={label}
                className={`px-3 py-3 font-medium whitespace-nowrap sm:px-4 ${align === 'right' ? 'text-right' : ''}`}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}
