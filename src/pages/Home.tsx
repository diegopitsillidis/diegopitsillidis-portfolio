import Hero from '../sections/Hero';
import Timelines from '../sections/Timelines';
import Work from '../sections/Work';
import LabTeaser from '../sections/LabTeaser';
import Services from '../sections/Services';
import AboutSection from '../sections/AboutSection';
import ContactSection from '../sections/ContactSection';
import { usePageMeta } from '../usePageMeta';

export default function Home() {
  usePageMeta({
    title: 'Web Design Limassol | Diego Pitsillidis, Software Engineer',
    description:
      'Web design in Limassol and across Cyprus by a software engineer: fast React websites and Shopify stores, built to be found on Google, plus SEO and ads.',
    path: '/',
  });

  return (
    <>
      <Hero />
      <Timelines />
      <Work />
      <Services />
      <AboutSection />
      <LabTeaser />
      <ContactSection />
    </>
  );
}
