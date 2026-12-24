import { useState } from 'react';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa6';
import { FiArrowUp, FiCheck, FiCopy, FiDownload, FiSend } from 'react-icons/fi';
import Rise from './Rise';
import { links, profile, settings } from '../content';
import { effects } from '../sound/soundscape';
import { rig } from '../world/store';
import pdf from '../assets/Sachintha Lakshan CV.pdf';

const TOPICS = ['a job', 'a project', 'an idea', 'something else'];
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Footer() {
  const [topic, setTopic] = useState(TOPICS[0]); const [copied, setCopied] = useState(false); const [sent, setSent] = useState(false);

  // There is no server, so the message is handed to the visitor's email app
  // once its light has started climbing the willow.
  const send = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = `${data.get('name')} would like to talk about ${topic}`;
    const href = `mailto:${links.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(data.get('message'))}`;
    if (!still()) rig.signal = 1;
    effects.signal(); setSent(true);
    setTimeout(() => { window.location.href = href; }, still() ? 0 : 1100);
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(links.email); setCopied(true); effects.touch(4); setTimeout(() => setCopied(false), 2500); } catch { setCopied(false); }
  };

  return (
    <footer id="contact" className="contact">
      <div className="place shell" data-stop="contact">
        <Rise className="place__text">
          <h2>{settings.contactHeading}</h2>
          <form className="whisper" onSubmit={send}>
            <p className="whisper__line"><label htmlFor="name">Hi {profile.name.split(/\s+/)[0]}, I’m</label> <input id="name" name="name" autoComplete="name" placeholder="your name" required /></p>
            <fieldset>
              <legend>and I’d like to talk about</legend>
              <div className="whisper__topics">
                {TOPICS.map((item) => <label key={item}><input type="radio" name="topic" value={item} checked={topic === item} onChange={() => setTopic(item)} /><span>{item}</span></label>)}
              </div>
            </fieldset>
            <label htmlFor="message" className="sr-only">Your message</label>
            <textarea id="message" name="message" rows="3" placeholder="Here’s what I have in mind…" required />
            <button type="submit" className="button button--main">Send it across the water <FiSend aria-hidden="true" /></button>
            <p className="whisper__note" role="status">{sent ? 'Your email app should be opening with the message ready to send. If it doesn’t, copy my address below.' : 'Opens your email app with the message written for you.'}</p>
          </form>
        </Rise>
      </div>
      <div className="shore shell">
        <p className="shore__email">
          <a href={`mailto:${links.email}`}>{links.email}</a>
          <button type="button" onClick={copy} aria-label="Copy email address">{copied ? <FiCheck /> : <FiCopy />}</button>
          <span role="status">{copied && 'Copied'}</span>
        </p>
        <ul>
          {links.linkedin && <li><a href={links.linkedin} target="_blank" rel="noopener noreferrer"><FaLinkedinIn aria-hidden="true" /> LinkedIn</a></li>}
          {links.github && <li><a href={links.github} target="_blank" rel="noopener noreferrer"><FaGithub aria-hidden="true" /> GitHub</a></li>}
          {links.others.map((link) => <li key={link.url}><a href={link.url} target="_blank" rel="noopener noreferrer">{link.label}</a></li>)}
          <li><a href={pdf} download><FiDownload aria-hidden="true" /> CV</a></li>
          <li><a href="#hero"><FiArrowUp aria-hidden="true" /> Back to the valley</a></li>
        </ul>
        <p>© {new Date().getFullYear()} {profile.name}</p>
      </div>
    </footer>
  );
}

export default Footer;
