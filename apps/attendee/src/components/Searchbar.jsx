import { useNavigate, useSearchParams } from 'react-router-dom';
import { CATEGORIES } from '@app/shared';
import Button from '@app/shared/components/Button';
import Card from '@app/shared/components/Card';
import Field from '@app/shared/components/Field';

// Searches and filters events. The choices are kept in the URL, so results can be shared.
export default function SearchBar() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  function handleSearch(e) {
    e.preventDefault();
    const filled = [...new FormData(e.currentTarget)].filter(([, value]) => value.trim());
    navigate(`/events?${new URLSearchParams(filled)}`);
  }

  return (
    <Card>
      <form
        key={params.toString()}
        onSubmit={handleSearch}
        className="grid grid-cols-2 gap-4 lg:grid-cols-[2fr_1fr_1fr_1fr_auto] lg:items-end"
      >
        <Field
          label="Search"
          className="col-span-2 lg:col-span-1"
          type="search"
          name="search"
          placeholder="Event, artist or venue"
          defaultValue={params.get('search') ?? ''}
        />
        <Field
          label="Category"
          className="col-span-2 lg:col-span-1"
          as="select"
          name="category"
          defaultValue={params.get('category') ?? ''}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </Field>
        <Field label="From" type="date" name="from" defaultValue={params.get('from') ?? ''} />
        <Field label="To" type="date" name="to" defaultValue={params.get('to') ?? ''} />
        <Button type="submit" className="col-span-2 lg:col-span-1">
          Search
        </Button>
      </form>
    </Card>
  );
}
