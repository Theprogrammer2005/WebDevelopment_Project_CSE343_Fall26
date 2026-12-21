import { APP_NAME } from '../index.js';
import PageHeader from './PageHeader.jsx';

// The wrapper of every page: same width and spacing, a heading, and the browser tab title.
export default function Page({ title, children, ...header }) {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-8 sm:px-6">
      <title>{`${title} · ${APP_NAME}`}</title>
      <PageHeader title={title} {...header} />
      {children}
    </main>
  );
}
