'use client';

import { useActionState } from 'react';
import { Loader2, Lock } from 'lucide-react';
import { login, type LoginState } from './actions';

const initial: LoginState = { error: '' };

export function LoginForm() {
  const [state, action, pending] = useActionState(login, initial);

  return (
    <form action={action} className="space-y-4">
      {state.error ? (
        <p role="alert" className="alert-danger rounded-lg px-3 py-2 text-sm">
          {state.error}
        </p>
      ) : null}
      <div>
        <label htmlFor="email" className="label">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="username"
          className="input"
          placeholder="owner@example.com"
        />
      </div>
      <div>
        <label htmlFor="password" className="label">
          Mật khẩu
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="input"
          placeholder="••••••••••"
        />
      </div>
      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
        {pending ? 'Đang đăng nhập…' : 'Đăng nhập'}
      </button>
    </form>
  );
}
