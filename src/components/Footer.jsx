import { useState } from 'react';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa6';
import { FiArrowUp, FiCheck, FiCopy, FiDownload, FiSend } from 'react-icons/fi';
import Decode from './Decode';
import Reveal from './Reveal';
import { effects } from '../sound/soundscape';
import pdf from '../assets/Sachintha Lakshan CV.pdf';

const EMAIL = 'sachintha2001lakshan@gmail.com';
const TOPICS = ['a job', 'a project', 'an idea', 'something else'];
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Footer() {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);

  // The site has no server, so the message is handed to the visitor's email
  // app, just after its light has climbed the tree.
  const send = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = `${data.get('name')} would like to talk about ${topic}`;
    const link = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(data.get('message'))}`;
    window.dispatchEvent(new Event('worlds:signal'));
    effects.signal();
    setSent(true);
    setTimeout(() => { window.location.href = link; }, still() ? 0 : 900);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      effects.touch(4);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <footer>
      <section id="contact" className="contact" data-zone="tree">
        <div className="contact__willow" data-world="willow" />
        <div className="sprite sprite--contact" data-world="sprite" data-seed="7" data-depth="50" />
        <div className="sprite sprite--contact-2" data-world="sprite" data-seed="8" data-depth="35" data-fade="0.8" />

        <div className="shell contact__inner">
          <h2 className="contact__title"><Decode text="The tree is listening" step={40} /></h2>
          <Reveal>
            <form className="whisper" onSubmit={send}>
              <p className="whisper__line">
                <label htmlFor="name">Hi Sachintha, I’m</label>{' '}
                <input id="name" name="name" autoComplete="name" placeholder="your name" required />
              </p>
              <fieldset className="whisper__line">
                <legend>and I’d like to talk about</legend>
                <div className="whisper__topics">
                  {TOPICS.map((item) => (
                    <label key={item}>
                      <input type="radio" name="topic" value={item} checked={topic === item} onChange={() => setTopic(item)} />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <label htmlFor="message" className="sr-only">Your message</label>
              <textarea id="message" name="message" rows="3" placeholder="Here’s what I have in mind…" required />
              <button type="submit" className="button button--gold">
                Send it up the tree <FiSend aria-hidden="true" />
              </button>
              <p className="whisper__note" role="status">
                {sent
                  ? 'Your email app should be opening with the message ready to send. If it doesn’t, copy my address below.'
                  : 'Opens your email app with the message written for you.'}
              </p>
            </form>
          </Reveal>
        </div>

        <div className="shell roots">
          <div className="roots__email">
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <button type="button" onClick={copy} aria-label="Copy email address">
              {copied ? <FiCheck /> : <FiCopy />}
            </button>
            <span role="status">{copied && 'Copied'}</span>
          </div>
          <ul>
            <li><a href="https://www.linkedin.com/in/sachintha-lakshan-ba293a2b4/" target="_blank" rel="noopener noreferrer"><FaLinkedinIn aria-hidden="true" /> LinkedIn</a></li>
            <li><a href="https://github.com/lakshan2001sachintha" target="_blank" rel="noopener noreferrer"><FaGithub aria-hidden="true" /> GitHub</a></li>
            <li><a href={pdf} download><FiDownload aria-hidden="true" /> CV</a></li>
            <li><a href="#hero"><FiArrowUp aria-hidden="true" /> Back to the sky</a></li>
          </ul>
          <p>© {new Date().getFullYear()} Sachintha Lakshan</p>
        </div>
      </section>
    </footer>
  );
}

export default Footer;
