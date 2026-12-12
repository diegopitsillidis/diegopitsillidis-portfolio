import Hero from '../sections/Hero';
import Work from '../sections/Work';
import LabTeaser from '../sections/LabTeaser';
import Services from '../sections/Services';
import AboutSection from '../sections/AboutSection';
import ContactSection from '../sections/ContactSection';
import { usePageMeta } from '../usePageMeta';

export default function Home() {
  usePageMeta({
    title: 'Diego Pitsillidis | Software Engineer & Web Developer in Limassol, Cyprus',
    description:
      'Full-stack software engineer in Limassol, Cyprus (.NET, Angular, React, AWS). Custom websites, Shopify stores, SEO and ads for businesses, plus interactive algorithm visualizers.',
    path: '/',
  });

  return (
    <>
      <Hero />
      <Work />
      <Services />
      <AboutSection />
      <LabTeaser />
      <ContactSection />
    </>
  );
}
