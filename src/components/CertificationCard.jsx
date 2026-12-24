import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import { FiArrowUpRight } from 'react-icons/fi';

const spring = { stiffness: 220, damping: 20 };

function CertificationCard({ image, title, issuer, date, link, index }) {
  const rotateX = useSpring(0, spring);
  const rotateY = useSpring(0, spring);
  const x = useMotionValue(50);
  const y = useMotionValue(50);
  const light = useMotionTemplate`radial-gradient(circle at ${x}% ${y}%, rgba(245,196,81,.35), rgba(56,189,248,.16) 35%, transparent 65%)`;

  const move = (event) => {
    if (event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - box.left) / box.width;
    const py = (event.clientY - box.top) / box.height;
    rotateX.set((0.5 - py) * 14);
    rotateY.set((px - 0.5) * 18);
    x.set(px * 100);
    y.set(py * 100);
  };
  const rest = () => { rotateX.set(0); rotateY.set(0); };

  return (
    <motion.div
      className="artifact"
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, delay: (index % 3) * 0.1, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        style={{ rotateX, rotateY }}
        onPointerMove={move}
        onPointerLeave={rest}
      >
        <span className="artifact__image">
          <img src={image} alt="" loading="lazy" />
          <motion.span className="artifact__light" style={{ background: light }} />
        </span>
        <span className="artifact__title">{title}</span>
        <span className="artifact__meta">
          {issuer}{date && `, ${date}`}
          <span>View <FiArrowUpRight aria-hidden="true" /></span>
        </span>
      </motion.a>
    </motion.div>
  );
}

export default CertificationCard;
