'use client';

import { useFormStatus } from 'react-dom';
import { Button, type ButtonProps } from './button';

/** Shows the loading state automatically while the parent form's Server Action is pending. */
export function SubmitButton({ children, ...props }: Omit<ButtonProps, 'type' | 'loading'>) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" loading={pending} {...props}>
      {children}
    </Button>
  );
}
