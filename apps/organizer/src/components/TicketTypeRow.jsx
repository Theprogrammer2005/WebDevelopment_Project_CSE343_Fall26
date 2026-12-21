import Button from '@app/shared/components/Button';
import Field from '@app/shared/components/Field';

// One ticket type in the event form. Types that already sold tickets can't be removed.
export default function TicketTypeRow({ type, errors = {}, onChange, onRemove }) {
  const field = (name) => ({
    value: type[name],
    error: errors[name],
    onChange: (e) => onChange({ [name]: e.target.value }),
  });

  return (
    <div className="flex flex-col gap-4 border-b border-line pb-4 sm:flex-row sm:items-start">
      <Field
        label="Name"
        maxLength={60}
        placeholder="e.g. General"
        className="flex-1"
        {...field('name')}
      />
      <Field
        label="Price (EGP)"
        type="number"
        min="0"
        step="1"
        placeholder="0"
        className="sm:w-28"
        {...field('price')}
      />
      <Field
        label="Quantity"
        type="number"
        min="1"
        step="1"
        placeholder="1"
        className="sm:w-28"
        {...field('quantity')}
      />
      <Button
        variant="secondary"
        className="self-start sm:mt-6"
        onClick={onRemove}
        disabled={type.sold > 0}
        aria-label={`Remove ticket type ${type.name}`}
      >
        {type.sold > 0 ? 'Has sales' : 'Remove'}
      </Button>
    </div>
  );
}
