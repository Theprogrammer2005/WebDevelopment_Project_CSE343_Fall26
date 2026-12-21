import { Link } from 'react-router-dom';

export default function TextLink({ className = '', ...props }) {
  return (
    <Link
      className={`w-fit rounded-md font-medium text-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${className}`}
      {...props}
    />
  );
}
