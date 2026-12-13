import { useEffect, useId, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { CONTACT_EMAIL } from '../content/site';
import { CONTACT_ENDPOINT as ENDPOINT } from '../config';
import Icon from '../components/layout/Icon';

const topics = ['A new website', 'A Shopify store', 'SEO & ads', 'An engineering role', 'Something else'] as const;
export type ContactTopic = (typeof topics)[number];
type Topic = ContactTopic;

function isTopic(value: unknown): value is Topic {
  return typeof value === 'string' && (topics as readonly string[]).includes(value);
}

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'error'; message: string };

function mailtoHref(topic: Topic, name: string, email: string, message: string): string {
  const subject = `${topic}: enquiry from ${name || 'your site'}`;
  const body = `${message}\n\n${name}\n${email}`;
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function ContactSection({ headingLevel = 2 }: { headingLevel?: 1 | 2 }) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  const id = useId();
  const [topic, setTopic] = useState<Topic>(topics[0]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  // An offer's button links here with the matching topic preselected.
  const location = useLocation();
  const requestedTopic: unknown = (location.state as { topic?: unknown } | null)?.topic;
  useEffect(() => {
    if (isTopic(requestedTopic)) setTopic(requestedTopic);
  }, [requestedTopic, location.key]);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!ENDPOINT) {
      // No backend configured for this build: hand off to the visitor's mail client.
      window.location.href = mailtoHref(topic, name, email, message);
      return;
    }
    setStatus({ kind: 'sending' });
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message: `[${topic}]\n\n${message}` }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus({ kind: 'sent' });
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setStatus({
        kind: 'error',
        message: `That didn’t send. Your message is still here, so try again, or email ${CONTACT_EMAIL} directly.`,
      });
    }
  };

  return (
    <section id="contact" className="section contact on-ink" aria-labelledby="contact-title">
      <div className="section__inner contact__grid">
        <div className="contact__intro">
          <Heading id="contact-title" className="section__title">
            What are you building?
          </Heading>
          <p className="section__intro">
            A new site, a store that should sell more, or an engineering role: send a few lines and get a reply within two
            working days.
          </p>
          <a className="contact__email" href={`mailto:${CONTACT_EMAIL}`}>
            <Icon name="mail" /> {CONTACT_EMAIL}
          </a>
        </div>

        <form className="contact__form" onSubmit={onSubmit} noValidate={false}>
          <fieldset className="contact__topics">
            <legend className="contact__label">What do you need?</legend>
            <div className="contact__chips">
              {topics.map((t) => (
                <label key={t} className="chip">
                  <input
                    type="radio"
                    name={`${id}-topic`}
                    value={t}
                    checked={topic === t}
                    onChange={() => setTopic(t)}
                  />
                  <span>{t}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="contact__row">
            <div className="field">
              <label htmlFor={`${id}-name`} className="contact__label">
                Name
              </label>
              <input
                id={`${id}-name`}
                name="name"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor={`${id}-email`} className="contact__label">
                Email
              </label>
              <input
                id={`${id}-email`}
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor={`${id}-message`} className="contact__label">
              A few lines about it
            </label>
            <textarea
              id={`${id}-message`}
              name="message"
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="What it is, who it’s for, and when you’d like it live."
            />
          </div>

          <div className="contact__submit">
            <button type="submit" className="btn btn--accent btn--lg" disabled={status.kind === 'sending'}>
              {status.kind === 'sending' ? 'Sending…' : 'Send message'} <Icon name="arrow-right" />
            </button>
            <p className="contact__status" role="status" aria-live="polite">
              {status.kind === 'sent' && 'Thanks, your message has arrived. Expect a reply within two working days.'}
              {status.kind === 'error' && status.message}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
