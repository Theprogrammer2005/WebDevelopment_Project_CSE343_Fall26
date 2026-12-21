import Button from './Button.jsx';
import Page from './Page.jsx';

export default function NotFound() {
  return (
    <Page title="Page not found" subtitle="The link may be old, or the address has a typo.">
      <div>
        <Button to="/">Go to the home page</Button>
      </div>
    </Page>
  );
}
