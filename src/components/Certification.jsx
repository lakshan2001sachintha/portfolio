import React from 'react';
import { motion } from 'framer-motion';
import CertificationCard from './CertificationCard';
import certificate1 from '../assets/certificate-one.png';
import certificate2 from '../assets/certificate-two.png';
import certificate3 from '../assets/certificate-three.png';
import certificate4 from '../assets/certificate-four.png';
import certificate5 from '../assets/certificate-five.png';

const Certification = () => {
  const certify = [
    {
      image: certificate1,
      title: 'Linux Fundamentals',
      issuer: 'Linux Foundation',
      link: 'https://www.credly.com/badges/e0de947a-6382-4e35-bd62-c1a7aa051ad0',
    },
    {
      image: certificate2,
      title: 'Docker Beginner',
      issuer: 'KodeKloud',
      link: 'https://learn.kodekloud.com/certificate/a6cf4bdc-5f0a-455f-8e6c-b5a29fdae090',
    },
    {
      image: certificate3,
      title: 'Agile Project Management',
      issuer: 'Moratuwa University / DP Education',
      link: 'https://www.linkedin.com/posts/sachintha-lakshan-ba293a2b4_pm-activity-7306227742562209792-fGLR/?utm_source=share&utm_medium=member_desktop&rcm=ACoAAEuZ6SoB32lU3lY-XxNsm0A_C-J3f7HjJLY',
    },
    {
      image: certificate4,
      title: 'Postman Essentials',
      issuer: 'KodeKloud',
      link: 'https://learn.kodekloud.com/certificate/88def181-24f8-43ea-a064-f7c22bac9725',
    },
    {
      image: certificate5,
      title: 'Multicloud Network Associate',
      issuer: 'Aviatrix',
      link: 'https://www.linkedin.com/posts/sachintha-lakshan-ba293a2b4_aviatrix-activity-7396212517565300736-J6or?utm_source=share&utm_medium=member_desktop&rcm=ACoAAEuZ6SoB32lU3lY-XxNsm0A_C-J3f7HjJLY',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
      },
    },
  };

  return (
    <section id="certifications" className="section-block">
      <div className="surface-card p-6 sm:p-10 lg:p-12 border-slate-800/80">
        <div className="surface-card__glow"></div>

        <div className="max-w-3xl content-grid gap-4 mb-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="section-kicker">STAR CREDENTIALS</span>
            <span className="text-xs font-mono text-[var(--star-cyan)]">CERTIFIED LOGS</span>
          </div>
          <h2 className="section-title">
            Industry achievements and verified technical credentials.
          </h2>
          <p className="section-lead">
            Certified qualifications verifying proficiency in Linux systems, Docker containerization, API testing, Agile management, and Multicloud networking.
          </p>
        </div>

        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={containerVariants}
          whileInView="visible"
          initial="hidden"
          viewport={{ once: true, amount: 0.15 }}
        >
          {certify.map((certification, index) => (
            <CertificationCard key={certification.title} index={index} {...certification} />
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Certification;
