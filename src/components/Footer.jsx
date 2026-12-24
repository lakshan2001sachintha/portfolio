import { useState } from 'react';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa6';
import { FiCheck, FiCopy, FiSend } from 'react-icons/fi';
import Decode from './Decode';
import Reveal from './Reveal';
import pdf from '../assets/Sachintha Lakshan CV.pdf';

const EMAIL = 'sachintha2001lakshan@gmail.com';

function Footer() {
  const [copied, setCopied] = useState(false);
  const [opened, setOpened] = useState(false);

  // The site has no server, so the message is handed to the visitor's email app.
  const send = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = `Hello from ${data.get('name')}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(data.get('message'))}`;
    setOpened(true);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <footer>
      <section id="contact" className="contact">
        <div className="world world--hole" data-world="hole" />
        <div className="shell contact__grid">
          <div>
            <h2 className="title"><Decode text="Send a signal" /></h2>
            <Reveal>
              <p className="lead">
                Have a role, a project or an idea? Black holes swallow most things,
                but messages here do reach me.
              </p>
              <p className="contact__email">
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                <button type="button" onClick={copy} aria-label="Copy email address">
                  {copied ? <FiCheck /> : <FiCopy />}
                </button>
                <span role="status">{copied && 'Copied'}</span>
              </p>
            </Reveal>
          </div>
          <Reveal>
            <form className="signal" onSubmit={send}>
              <label htmlFor="name">Your name</label>
              <input id="name" name="name" autoComplete="name" required />
              <label htmlFor="message">Message</label>
              <textarea id="message" name="message" rows="5" required />
              <button type="submit" className="button button--gold">
                Write the email <FiSend aria-hidden="true" />
              </button>
              <p role="status">
                {opened
                  ? 'Your email app should be open with the message ready to send. If it isn’t, copy the address instead.'
                  : 'This opens your email app with the message filled in.'}
              </p>
            </form>
          </Reveal>
        </div>
      </section>
      <div className="shell footer">
        <p>© {new Date().getFullYear()} Sachintha Lakshan</p>
        <a href={pdf} download>Download CV</a>
        <a href="https://github.com/lakshan2001sachintha" target="_blank" rel="noopener noreferrer"><FaGithub aria-hidden="true" /> GitHub</a>
        <a href="https://www.linkedin.com/in/sachintha-lakshan-ba293a2b4/" target="_blank" rel="noopener noreferrer"><FaLinkedinIn aria-hidden="true" /> LinkedIn</a>
        <a href="#hero">Back to the surface</a>
      </div>
    </footer>
  );
}

export default Footer;
