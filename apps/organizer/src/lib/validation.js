export function validateEventForm(values) {
  const errors = {};
  const ticketRowErrors = [];

  if (!values.title.trim()) errors.title = 'Enter an event title';
  if (!values.description.trim()) {
    errors.description = 'Enter an event description';
  }
  if (!values.category) errors.category = 'Select a category';

  if (!values.dateTime) {
    errors.dateTime = 'Enter a date and time';
  } else if (Number.isNaN(new Date(values.dateTime).getTime())) {
    errors.dateTime = 'Enter a valid date and time';
  } else if (new Date(values.dateTime) <= new Date()) {
    errors.dateTime = 'Choose a date in the future';
  }

  if (!values.venue.trim()) errors.venue = 'Enter a venue';

  const image = (values.image || '').trim();
  if (image) {
    try {
      const url = new URL(image);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        errors.image = 'Enter a valid image URL starting with http:// or https://';
      }
    } catch {
      errors.image = 'Enter a valid image URL';
    }
  }

  if (values.ticketTypes.length === 0) {
    errors.ticketTypes = 'Add at least one ticket type';
  } else {
    const seenNames = new Map();

    values.ticketTypes.forEach((ticket, index) => {
      const rowError = {};
      const name = ticket.name.trim();

      if (!name) {
        rowError.name = 'Enter a ticket type name';
      } else {
        const key = name.toLowerCase();
        if (seenNames.has(key)) {
          rowError.name = 'Ticket type names must be unique';
        } else {
          seenNames.set(key, index);
        }
      }

      const price = Number(ticket.price);
      if (ticket.price === '' || Number.isNaN(price) || price < 0) {
        rowError.price = 'Enter a price of 0 or more';
      }

      const quantity = Number(ticket.quantity);
      if (
        ticket.quantity === '' ||
        Number.isNaN(quantity) ||
        !Number.isInteger(quantity) ||
        quantity < 1
      ) {
        rowError.quantity = 'Enter a quantity of 1 or more';
      }

      ticketRowErrors[index] = rowError;
    });
  }

  const hasRowErrors = ticketRowErrors.some((row) => row && Object.keys(row).length > 0);

  return {
    errors,
    ticketRowErrors,
    valid: Object.keys(errors).length === 0 && !hasRowErrors,
  };
}
