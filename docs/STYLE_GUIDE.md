# Style guide

How the attendee and organizer apps should look, and how to write the styles. Both apps use the same colors, text sizes and components, so they read as one product.

**The short version**

1. Style with Tailwind classes. No new CSS files and no inline `style={{ }}`.
2. Use the color names below (`bg-ink`, `text-muted`). Never type a hex code in a component.
3. Use the [shared components](#components) instead of designing a new button, input or card.
4. Build for phone width first, then add `sm:`, `md:` and `lg:` for wider screens.

## Where things are

| What                         | Where                             | Import it with                  |
| ---------------------------- | --------------------------------- | ------------------------------- |
| Color names                  | `packages/shared/src/theme.css`   | Already loaded in both apps     |
| Components used by both apps | `packages/shared/src/components/` | `@app/shared/components/Button` |
| Helpers and hooks            | `packages/shared/src/lib/`        | `@app/shared/lib/format`        |
| Components of one app        | `apps/<app>/src/components/`      | `../components/EventCard`       |

To change a color, change it in `theme.css` and both apps update.

## Colors

Each name works with any Tailwind color class: `bg-ink`, `text-ink`, `border-ink`.

| Name            | Hex       | Use it for                                          |
| --------------- | --------- | --------------------------------------------------- |
| `ink`           | `#222222` | Main text, primary buttons                          |
| `ink-hover`     | `#444444` | Primary button on hover                             |
| `muted`         | `#5f5f5f` | Secondary text: dates, venues, hints                |
| `surface`       | `#ffffff` | Page, card and input backgrounds                    |
| `surface-muted` | `#f5f5f5` | Hover backgrounds, table headers, empty image areas |
| `line`          | `#e0e0e0` | Card borders and dividers                           |
| `line-strong`   | `#767676` | Borders of inputs and secondary buttons             |
| `accent`        | `#0f766e` | Links, focus outlines, the selected tab or filter   |
| `accent-soft`   | `#e6f4f2` | Background of a selected tab or filter              |
| `success`       | `#166534` | Something worked or is confirmed                    |
| `warning`       | `#92400e` | Needs attention soon                                |
| `danger`        | `#b42318` | Errors, and buttons that delete or cancel           |
| `danger-hover`  | `#912018` | Danger button on hover                              |

`success`, `warning` and `danger` each have a `-soft` background, such as `bg-success-soft text-success`.

- The interface is black, white and gray on purpose, so the event images bring the color.
- Use `accent` sparingly. If everything is teal, nothing stands out.
- Don't rely on color alone. Write "Cancelled", don't only turn it red.
- Every text color above is readable on `surface` (at least 4.5:1 contrast). Grays lighter than `muted` are not, so don't use them for text.

## Text

We use Tailwind's default system font, so there is nothing to install.

| Use                         | Classes                                   |
| --------------------------- | ----------------------------------------- |
| Page title (one per page)   | `text-2xl font-bold sm:text-3xl`          |
| Section title               | `text-xl font-semibold`                   |
| Card title                  | `text-base font-semibold`                 |
| Normal text                 | `text-base`                               |
| Labels, buttons, table text | `text-sm`                                 |
| Dates, venues, hints        | `text-sm text-muted`                      |
| Badges                      | `text-xs font-medium` (the smallest size) |

- Use real headings in order: `h1`, then `h2`, then `h3`. Choose the tag for its meaning and the classes for its size.
- Write in sentence case: "Create event", not "Create Event" or "CREATE EVENT".

## Spacing, corners and shadows

Use Tailwind's spacing steps, not custom values like `p-[13px]`.

| Where                          | Classes        |
| ------------------------------ | -------------- |
| Icon next to its text          | `gap-2`        |
| Label to its input             | `gap-1`        |
| Between form fields            | `gap-4`        |
| Inside a card                  | `p-4`          |
| Between cards                  | `gap-4`        |
| Between sections of a page     | `gap-10`       |
| Corners: buttons and inputs    | `rounded-md`   |
| Corners: cards and images      | `rounded-lg`   |
| Corners: badges, round buttons | `rounded-full` |

Cards have a border and no shadow. Use `shadow-lg` only for things that float above the page, such as menus and dialogs.

## Layout

Every page uses `Page`, so content lines up everywhere and the browser tab has a title:

```jsx
<Page title="My events" subtitle="…" backTo="/" backLabel="My events" actions={<Button to="…" />}>
  <Section title="Attendees">…</Section>
</Page>
```

Event cards go in a grid that grows with the screen:

```jsx
<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{/* cards */}</div>
```

Forms use one column and stay narrow: `max-w-xl`.

| Prefix | From width | Think of it as |
| ------ | ---------- | -------------- |
| none   | 0          | Phone          |
| `sm:`  | 640px      | Large phone    |
| `md:`  | 768px      | Tablet         |
| `lg:`  | 1024px     | Laptop         |

**The two apps differ in density, not in style.** The attendee app is for browsing, so use image cards and more space. The organizer app is for getting work done, so use tables and compact lists for bookings and attendees.

## Components

Both apps use these from `packages/shared/src/components/`. If one is missing something, improve it there instead of making a copy.

| Component       | Use it for                                                                    |
| --------------- | ----------------------------------------------------------------------------- |
| `Page`          | The wrapper and heading of every page                                         |
| `Section`       | A titled part of a page                                                       |
| `Button`        | Actions. With `to="/path"` it becomes a link that looks like a button         |
| `TextLink`      | A link inside text                                                            |
| `Field`         | A label, its input and its error. `as="select"` or `as="textarea"` for others |
| `Card`          | A bordered box                                                                |
| `Badge`         | A short status. `tone` is `success`, `warning`, `danger` or `neutral`         |
| `Table`, `Cell` | Rows of data. Give numbers `align="right"`                                    |
| `EventImage`    | An event image in 16:9, or a gray area when there is none                     |
| `Message`       | The result of an action, such as "Rating saved."                              |
| `Loadable`      | The loading and error states of data from `useApi`                            |
| `EmptyState`    | What to show when a list is empty                                             |
| `ConfirmDialog` | Asking before something that can't be undone                                  |

A page that loads data looks like this:

```jsx
const request = useApi('/events');

<Loadable request={request} name="events">
  {(events) =>
    events.length === 0 ? <EmptyState title="No events yet" /> : <EventGrid events={events} />
  }
</Loadable>;
```

### Buttons

| Variant     | Use it for                                    | Example                       |
| ----------- | --------------------------------------------- | ----------------------------- |
| `primary`   | The main action. One per section.             | Confirm booking, Create event |
| `secondary` | Everything else                               | Edit, View event              |
| `danger`    | Actions that delete or cancel. Confirm first. | Cancel event, Cancel booking  |

- Say what the button does: "Save event", not "Submit" or "OK".
- Put buttons that sit side by side in `<div className="flex flex-wrap gap-2">`, so they move to a new line on phones.
- A button with only an icon needs an `aria-label`.
- In a form, the submit button needs `type="submit"`.

### Forms

- Every input has a visible label. A placeholder is an example, not a label.
- Error messages say how to fix the problem: "Enter a price of 0 or more", not "Invalid input".

### Badges

| Tone      | Meaning | Examples           |
| --------- | ------- | ------------------ |
| `success` | Good    | On sale, Confirmed |
| `warning` | Careful | Few tickets left   |
| `danger`  | Bad     | Cancelled, 1 flag  |
| `neutral` | Neutral | Sold out, Past     |

### Loading, empty and error

Every page that loads data needs all three:

| State   | Component    | Example                                                                 |
| ------- | ------------ | ----------------------------------------------------------------------- |
| Loading | `Loadable`   | "Loading events…"                                                       |
| Error   | `Loadable`   | "We couldn’t load the events." with a "Try again" button                |
| Empty   | `EmptyState` | "No events match your search" and "Try another word, category or date." |

## Dates and prices

| What          | Format                       | Use from `@app/shared/lib/format` |
| ------------- | ---------------------------- | --------------------------------- |
| Date          | `Sat, 12 Dec 2026`           | `formatDate`                      |
| Date and time | `Sat, 12 Dec 2026 · 8:00 PM` | `formatDateTime`                  |
| Price         | `EGP 1,250`, or `Free` for 0 | `formatPrice`                     |

Never write a date like `1/12/2026`: it could be January or December.

## Accessibility

- Everything clickable works with the keyboard and shows a focus outline. Never remove an outline without replacing it.
- Give an image `alt` text that describes it. If the text next to it already says the same thing, use `alt=""`.
- Make buttons and inputs at least 40px tall (`h-10`).

## Writing the code

- Component files are `PascalCase.jsx`, with one component per file.
- If the same classes appear a third time, make a component.
- Tailwind only finds complete class names. `bg-${color}` does not work, so use a lookup object like `VARIANTS` in `Button.jsx`.
- Our CSS files override Tailwind classes. If a Tailwind class seems to do nothing, look for an old CSS rule on the same element and remove it.
- Run `npm run format` before you commit.

## Before you open a pull request

- [ ] No hex codes, inline styles or new CSS files
- [ ] Looks right at phone width (375px) and laptop width
- [ ] You can use it with only the keyboard, and you can see where the focus is
- [ ] Loading, empty and error states are there
- [ ] `npm run format` and `npm run lint` pass
