import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Lets its children surface one after another as they scroll into view. */
function Rise({ children, ...props }) {
  const ref = useRef(null);
  useEffect(() => {
    const media = gsap.matchMedia(ref);
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(ref.current.children, {
        autoAlpha: 0, y: 34, filter: 'blur(8px)', duration: 1.2, stagger: 0.1, ease: 'power3.out', clearProps: 'filter,transform,opacity,visibility',
        scrollTrigger: { trigger: ref.current, start: 'top 82%', once: true },
      });
    });
    return () => media.revert();
  }, []);
  return <div ref={ref} {...props}>{children}</div>;
}

export default Rise;
