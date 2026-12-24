import CertificationCard from './CertificationCard';
import Decode from './Decode';
import linux from '../assets/web/cert-1.webp';
import docker from '../assets/web/cert-2.webp';
import agile from '../assets/web/cert-3.webp';
import postman from '../assets/web/cert-4.webp';
import multicloud from '../assets/web/cert-5.webp';

const certificates = [
  {
    image: multicloud,
    title: 'Multicloud Network Associate',
    issuer: 'Aviatrix',
    date: 'Nov 2025',
    link: 'https://www.linkedin.com/posts/sachintha-lakshan-ba293a2b4_aviatrix-activity-7396212517565300736-J6or',
  },
  {
    image: linux,
    title: 'Introduction to Linux',
    issuer: 'The Linux Foundation',
    date: 'Sep 2025',
    link: 'https://www.credly.com/badges/e0de947a-6382-4e35-bd62-c1a7aa051ad0',
  },
  {
    image: docker,
    title: 'Docker for the Absolute Beginner',
    issuer: 'KodeKloud',
    date: 'Aug 2025',
    link: 'https://learn.kodekloud.com/certificate/a6cf4bdc-5f0a-455f-8e6c-b5a29fdae090',
  },
  {
    image: agile,
    title: 'Agile Project Management in ICT Projects',
    issuer: 'University of Moratuwa',
    link: 'https://www.linkedin.com/posts/sachintha-lakshan-ba293a2b4_pm-activity-7306227742562209792-fGLR/',
  },
  {
    image: postman,
    title: 'Postman Essentials',
    issuer: 'KodeKloud',
    date: 'Feb 2025',
    link: 'https://learn.kodekloud.com/certificate/88def181-24f8-43ea-a064-f7c22bac9725',
  },
];

function Certification() {
  return (
    <section id="certifications" data-zone="forest" className="section shell">
      <h2 className="title"><Decode text="Certificates gathered" /></h2>
      <div className="artifacts">
        {certificates.map((certificate, index) => (
          <CertificationCard key={certificate.title} index={index} {...certificate} />
        ))}
      </div>
    </section>
  );
}

export default Certification;
