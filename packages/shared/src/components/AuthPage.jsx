import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAction } from '../lib/useAction.js';
import { useAuth } from '../lib/useAuth.js';
import Button from './Button.jsx';
import Field from './Field.jsx';
import Message from './Message.jsx';
import Page from './Page.jsx';
import TextLink from './TextLink.jsx';

// The sign-in page, and the register page when `isNew` is set.
export default function AuthPage({ isNew = false, subtitle }) {
  const { user, signIn, register } = useAuth();
  const location = useLocation();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const submit = useAction(() => (isNew ? register(values) : signIn(values)));

  if (user) return <Navigate to={location.state?.from ?? '/'} replace />;

  const field = (name) => ({
    name,
    value: values[name],
    onChange: (e) => setValues({ ...values, [name]: e.target.value }),
    required: true,
  });

  return (
    <Page title={isNew ? 'Create an account' : 'Sign in'} subtitle={subtitle}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit.run();
        }}
        className="flex max-w-xl flex-col gap-4"
      >
        {isNew && <Field label="Name" autoComplete="name" maxLength={80} {...field('name')} />}
        <Field label="Email" type="email" autoComplete="email" {...field('email')} />
        <Field
          label={isNew ? 'Password (at least 8 characters)' : 'Password'}
          type="password"
          autoComplete={isNew ? 'new-password' : 'current-password'}
          minLength={isNew ? 8 : undefined}
          {...field('password')}
        />
        <Message>{submit.error}</Message>
        <Button type="submit" disabled={submit.busy} className="self-start">
          {isNew ? 'Create account' : 'Sign in'}
        </Button>
        <p className="text-sm text-muted">
          {isNew ? 'Already have an account? ' : 'New here? '}
          <TextLink to={isNew ? '/login' : '/register'} state={location.state}>
            {isNew ? 'Sign in' : 'Create an account'}
          </TextLink>
        </p>
      </form>
    </Page>
  );
}
