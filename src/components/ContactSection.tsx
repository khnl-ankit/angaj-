'use client';

import { ArrowUpRight, Check, Copy, Mail, Send } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import type { SocialLink } from '@/types/database';
import { Reveal } from './Reveal';

interface ContactSectionProps {
  contactEmail: string;
  socialLinks: SocialLink[];
}

export function ContactSection({
  contactEmail,
  socialLinks,
}: ContactSectionProps) {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<
    'idle' | 'submitting' | 'success' | 'error'
  >('idle');
  const [feedback, setFeedback] = useState('');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('submitting');
    setFeedback('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
          website: honeypot,
        }),
      });

      const payload = (await res.json()) as {
        error?: string;
        message?: string;
      };

      if (!res.ok) {
        setStatus('error');
        setFeedback(payload.error || 'Could not send your message.');
        return;
      }

      setStatus('success');
      setFeedback(
        payload.message || 'Thank you — your message has been received.',
      );
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setStatus('error');
      setFeedback('Network error while sending your message. Please try again.');
    }
  };

  return (
    <section id="contact" className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-12">
            <span className="font-mono-label text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
              05 / Contact
            </span>
            <h2 className="font-editorial mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Let&apos;s connect.
            </h2>
            <p className="mt-3 max-w-xl text-sm text-[var(--text-secondary)] sm:text-base">
              Always happy to talk about planted tanks, animal care, school
              projects, or casual gaming sessions.
            </p>
          </div>
        </Reveal>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Column: Email & Social Cards */}
          <Reveal className="space-y-4 lg:col-span-5">
            <div className="studio-card rounded-2xl p-6">
              <span className="font-mono-label text-[11px] uppercase tracking-wider text-[var(--accent)]">
                Direct Email
              </span>
              <p className="font-editorial mt-2 break-all text-lg font-bold text-[var(--text-primary)]">
                {contactEmail}
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <a
                  href={`mailto:${contactEmail}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--btn-on-accent)] transition hover:opacity-95"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Send Email</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--grid-line)] bg-[var(--bg-secondary)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-hover)]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="studio-card rounded-2xl p-6">
              <span className="font-mono-label block text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                Social Profiles
              </span>
              <ul className="mt-4 space-y-2.5">
                {socialLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between rounded-xl border border-[var(--grid-line)] bg-[var(--bg-secondary)]/80 px-4 py-3 text-sm transition hover:border-[var(--border-hover)]"
                    >
                      <div>
                        <span className="font-editorial font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                          {link.label}
                        </span>
                        {link.handle && (
                          <span className="ml-2 text-xs text-[var(--text-secondary)]">
                            {link.handle}
                          </span>
                        )}
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-[var(--text-secondary)] transition group-hover:text-[var(--accent)]" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          {/* Right Column: Contact Form */}
          <Reveal delayMs={80} className="lg:col-span-7">
            <div className="studio-card rounded-3xl p-6 sm:p-8">
              {status === 'success' ? (
                <div role="status" className="py-12 text-center">
                  <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--accent)]/40 bg-[var(--bg-secondary)] text-[var(--accent)]">
                    <Check className="h-5 w-5" />
                  </div>
                  <h3 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
                    Message Received
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
                    {feedback}
                  </p>
                  <button
                    type="button"
                    onClick={() => setStatus('idle')}
                    className="mt-6 rounded-xl border border-[var(--grid-line)] bg-[var(--bg-secondary)] px-5 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-hover)]"
                  >
                    Send Another Note
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="contact-website">Website</label>
                    <input
                      id="contact-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                      >
                        Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={100}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full rounded-xl border border-[var(--grid-line)] bg-[var(--bg-secondary)] px-4 py-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--accent)] focus:outline-none sm:text-sm"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                      >
                        Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        maxLength={160}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-[var(--grid-line)] bg-[var(--bg-secondary)] px-4 py-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--accent)] focus:outline-none sm:text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      required
                      minLength={2}
                      maxLength={160}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="What is this about?"
                      className="w-full rounded-xl border border-[var(--grid-line)] bg-[var(--bg-secondary)] px-4 py-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--accent)] focus:outline-none sm:text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      minLength={10}
                      maxLength={3000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your message..."
                      className="w-full resize-y rounded-xl border border-[var(--grid-line)] bg-[var(--bg-secondary)] px-4 py-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-[var(--accent)] focus:outline-none sm:text-sm"
                    />
                  </div>

                  {status === 'error' && feedback && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-rose-400"
                    >
                      {feedback}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3.5 text-sm font-semibold text-[var(--btn-on-accent)] shadow-lg transition hover:-translate-y-0.5 hover:opacity-95 disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    <span>
                      {status === 'submitting' ? 'Sending...' : 'Send Message'}
                    </span>
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
