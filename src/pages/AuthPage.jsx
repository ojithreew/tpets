import { useState } from 'react';
import { login, register } from '../db/auth.js';

export default function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();

    if (busy) return;

    setBusy(true);
    setError('');

    try {
      const user =
        mode === 'login'
          ? await login(username, password)
          : await register(username, password);

      onAuthenticated(user);
    } catch (e) {
      setError(e.message || 'Tidak dapat masuk.');
    } finally {
      setBusy(false);
    }
  }

  const switchMode = () => {
    if (busy) return;

    setMode(mode === 'login' ? 'register' : 'login');
    setError('');
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 bg-[#1a1a1a] text-[#e5e5e5] font-mono antialiased">

      {/* Authentication Card */}
      <section
        className="relative w-full max-w-[360px] md:max-w-[480px] bg-[#222222] border-2 border-[#3a3a3a] shadow-[3px_3px_0_0_#000000,6px_6px_0_0_rgba(255,255,255,0.04)]"
        style={{ imageRendering: 'pixelated' }}
      >

        {/* macOS Title Bar */}
        <div className="flex items-center justify-between px-3 md:px-4 py-2 md:py-2.5 border-b-2 border-[#3a3a3a] bg-[#2a2a2a]">
          <span className="text-[10px] md:text-[11px] text-[#7a7a7a] tracking-widest uppercase">
            {mode === 'login' ? 'login' : 'register'}
          </span>

          <div className="flex items-center gap-1.5 md:gap-2">
            <span className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-[#ff5f57] border border-[#c94a43]" />
            <span className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-[#febc2e] border border-[#c99422]" />
            <span className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-[#28c840] border border-[#1f9a32]" />
          </div>
        </div>

        {/* Form Content */}
        <div className="px-5 py-5 md:px-8 md:py-8">
          <form
            onSubmit={submit}
            className="flex flex-col gap-3.5 md:gap-5"
            noValidate
          >

            {/* Username */}
            <label className="flex flex-col gap-1.5 md:gap-2">
              <span className="text-[10px] md:text-[12px] font-bold uppercase tracking-widest text-[#8a8a8a]">
                Nama Pet
              </span>

              <input
                className="w-full px-2.5 md:px-3.5 py-2 md:py-3 text-sm md:text-base rounded-none bg-[#1a1a1a] border-2 border-[#3a3a3a] text-[#f5f5f5] placeholder:text-[#5a5a5a] transition-colors hover:border-[#4a4a4a] focus:outline-none focus:border-[#8a8a8a] focus:shadow-[2px_2px_0_0_#8a8a8a] disabled:opacity-60"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={24}
                required
                autoComplete="username"
                placeholder="contoh: Budi"
                disabled={busy}
              />
            </label>

            {/* Password */}
            <label className="flex flex-col gap-1.5 md:gap-2">
              <span className="text-[10px] md:text-[12px] font-bold uppercase tracking-widest text-[#8a8a8a]">
                Password
              </span>

              <input
                className="w-full px-2.5 md:px-3.5 py-2 md:py-3 text-sm md:text-base rounded-none bg-[#1a1a1a] border-2 border-[#3a3a3a] text-[#f5f5f5] placeholder:text-[#5a5a5a] transition-colors hover:border-[#4a4a4a] focus:outline-none focus:border-[#8a8a8a] focus:shadow-[2px_2px_0_0_#8a8a8a] disabled:opacity-60"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                minLength={6}
                required
                autoComplete={
                  mode === 'login' ? 'current-password' : 'new-password'
                }
                placeholder="min. 6 karakter"
                disabled={busy}
              />
            </label>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="px-2.5 md:px-3.5 py-2 md:py-3 text-[12px] md:text-[13px] leading-snug rounded-none text-[#ff8a8a] bg-[#2a1515] border-2 border-[#5a2525]"
              >
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              className="px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base font-bold uppercase tracking-wider rounded-none text-[#1a1a1a] bg-[#e5e5e5] border-2 border-[#e5e5e5] transition-colors hover:bg-[#ffffff] hover:border-[#ffffff] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none shadow-[2px_2px_0_0_#8a8a8a] disabled:opacity-60 disabled:cursor-default disabled:active:translate-x-0 disabled:active:translate-y-0 disabled:active:shadow-[2px_2px_0_0_#8a8a8a] disabled:hover:bg-[#e5e5e5] disabled:hover:border-[#e5e5e5]"
              disabled={busy}
              type="submit"
            >
              {busy ? (
                <span className="inline-flex items-center justify-center gap-1.5">
                  <span className="inline-block w-3 h-3 md:w-3.5 md:h-3.5 border-2 border-[#1a1a1a] border-t-transparent rounded-full animate-spin" />
                  Memproses
                </span>
              ) : (
                mode === 'login' ? 'Masuk' : 'Daftar'
              )}
            </button>
          </form>

          {/* Switch Login / Register */}
          <div className="mt-5 md:mt-7 pt-4 md:pt-6 border-t-2 border-[#3a3a3a] text-[12px] md:text-[13px] text-[#8a8a8a] text-center">
            <span>
              {mode === 'login'
                ? 'Belum punya akun?'
                : 'Sudah punya akun?'}
            </span>{' '}

            <button
              className="p-0 text-[12px] md:text-[13px] font-bold text-[#e5e5e5] hover:text-[#ffffff] underline decoration-2 decoration-[#4a4a4a] underline-offset-2 hover:decoration-[#e5e5e5] transition-colors disabled:opacity-40 disabled:cursor-default"
              onClick={switchMode}
              type="button"
              disabled={busy}
            >
              {mode === 'login' ? 'Daftar' : 'Masuk'}
            </button>
          </div>
        </div>
      </section>

      {/* Developer Credit */}
      <div className="mt-6 text-center space-y-1.5">
        <p className="text-[10px] md:text-xs text-[#777777] tracking-wide">
          Designed with ❤️ by{' '}
          <a
            href="https://github.com/ojithreew"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#e5e5e5] font-bold underline underline-offset-4 decoration-[#555555] hover:text-white hover:decoration-white transition-colors"
          >
            ojithreew
          </a>
        </p>

        <p className="text-[10px] md:text-xs text-[#777777] tracking-wide">
          Want to know more? Visit the developer on{' '}
          <a
            href="https://github.com/ojithreew"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#e5e5e5] underline underline-offset-2 decoration-[#555555] hover:text-white transition-colors"
          >
            GitHub
          </a>
        </p>
      </div>

    </main>
  );
}