export default function Cell({ align, children }) {
  return (
    <td className={`px-3 py-3 sm:px-4 ${align === 'right' ? 'text-right tabular-nums' : ''}`}>
      {children}
    </td>
  );
}
