import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Button from '@app/shared/components/Button';
import Card from '@app/shared/components/Card';
import Field from '@app/shared/components/Field';
import Loadable from '@app/shared/components/Loadable';
import Message from '@app/shared/components/Message';
import Section from '@app/shared/components/Section';
import TextLink from '@app/shared/components/TextLink';
import { api } from '@app/shared/lib/api';
import { hasStarted } from '@app/shared/lib/events';
import { formatDate } from '@app/shared/lib/format';
import { useAction } from '@app/shared/lib/useAction';
import { useApi } from '@app/shared/lib/useApi';
import { useAuth } from '@app/shared/lib/useAuth';
import CommentSummary from './CommentSummary';
import RatingForm from './RatingForm';

function getRatingText({ ratingCount, averageRating }) {
  if (ratingCount === 0) return 'No ratings yet. People who booked can rate once the event starts.';
  return `Rated ${averageRating} out of 5 by ${ratingCount} ${ratingCount === 1 ? 'person' : 'people'}.`;
}

export default function EventFeedback({ event, onRated }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [text, setText] = useState('');
  const comments = useApi(`/events/${event._id}/comments`);
  const canRate = event.mine?.hasBooking && hasStarted(event) && event.status !== 'cancelled';

  const post = useAction(async () => {
    await api(`/events/${event._id}/comments`, { method: 'POST', body: { text } });
    setText('');
    comments.reload();
  });

  return (
    <Section title="Ratings and comments">
      <p className="text-sm text-muted">{getRatingText(event)}</p>

      {user ? (
        <>
          {canRate && <RatingForm event={event} onRated={onRated} />}
          <CommentSummary eventId={event._id} />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              post.run();
            }}
            className="flex flex-col gap-4"
          >
            <Field
              label="Your comment"
              as="textarea"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ask a question or share how the event went"
              maxLength={1000}
              required
            />
            <Message>{post.error}</Message>
            <Button type="submit" className="self-start" disabled={post.busy}>
              Post comment
            </Button>
          </form>
        </>
      ) : (
        <p className="text-base">
          <TextLink to="/login" state={{ from: pathname }}>
            Sign in
          </TextLink>{' '}
          to rate, comment and see an AI summary of the comments.
        </p>
      )}

      <Loadable request={comments} name="comments">
        {(list) =>
          list.length === 0 ? (
            <p className="text-sm text-muted">No comments yet. Be the first to leave one.</p>
          ) : (
            list.map((comment) => (
              <Card key={comment._id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-base font-semibold">{comment.attendee.name}</h3>
                  <p className="text-sm text-muted">{formatDate(comment.createdAt)}</p>
                </div>
                <p dir="auto" className="mt-1 text-base break-words whitespace-pre-line">
                  {comment.text}
                </p>
              </Card>
            ))
          )
        }
      </Loadable>
    </Section>
  );
}
