import Cell from '@app/shared/components/Cell';
import Table from '@app/shared/components/Table';
import { formatPrice } from '@app/shared/lib/format';

const COLUMNS = [
  { label: 'Ticket' },
  { label: 'Price', align: 'right' },
  { label: 'Quantity', align: 'right' },
  { label: 'Subtotal', align: 'right' },
];

// items: [{ name, price, quantity }]
export default function OrderTable({ items }) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <Table columns={COLUMNS}>
      {items.map((item) => (
        <tr key={item.name}>
          <Cell>{item.name}</Cell>
          <Cell align="right">{formatPrice(item.price)}</Cell>
          <Cell align="right">{item.quantity}</Cell>
          <Cell align="right">{formatPrice(item.price * item.quantity)}</Cell>
        </tr>
      ))}
      <tr className="font-semibold">
        <Cell>Total</Cell>
        <Cell />
        <Cell />
        <Cell align="right">{formatPrice(total)}</Cell>
      </tr>
    </Table>
  );
}
