import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { TextField, type TextFieldProps } from './TextField';

type PasswordFieldProps = Omit<TextFieldProps, 'type' | 'trailing'>;

/** Password input with a show/hide toggle that has a text label, not just an icon. */
export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <TextField
      {...props}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-controls={props.id}
          className="inline-flex min-h-12 min-w-12 items-center gap-2 rounded-lg px-3 text-lg font-bold text-charcoal transition-colors duration-200 hover:bg-milk"
        >
          <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
          <span>{visible ? 'Hide' : 'Show'}</span>
          <span className="sr-only"> password</span>
        </button>
      }
    />
  );
}
