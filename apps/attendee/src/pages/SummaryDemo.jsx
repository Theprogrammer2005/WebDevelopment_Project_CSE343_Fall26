import { useParams } from 'react-router-dom';
import { demoId, demoFeedback } from '@app/shared/demoFeedback';
import Card from '@app/shared/components/Card';
import Page from '@app/shared/components/Page';
import Section from '@app/shared/components/Section';
import CommentSummary from '../components/CommentSummary';

// Shows the AI summary on its own. `npm run demo:summary` serves it with sample comments.
export default function SummaryDemo() {
  const { eventId } = useParams();

  return (
    <Page title="Event feedback">
      <Section title="Attendee comments" className="max-w-xl">
        {import.meta.env.DEV && eventId === demoId && (
          <>
            <p className="text-sm font-medium text-muted">Local demo · 3 sample comments</p>
            {demoFeedback.map((text) => (
              <Card key={text}>{text}</Card>
            ))}
          </>
        )}
        <CommentSummary eventId={eventId} />
      </Section>
    </Page>
  );
}
