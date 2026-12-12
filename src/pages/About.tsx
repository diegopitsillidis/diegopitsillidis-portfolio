import AboutSection from '../sections/AboutSection';
import ContactSection from '../sections/ContactSection';
import { usePageMeta } from '../usePageMeta';

export default function About() {
  usePageMeta({
    title: 'About Diego Pitsillidis | Full-Stack Developer, Limassol',
    description:
      'Full-stack developer with a First Class Honours degree, working across .NET, Angular, React and AWS with TDD and CI/CD. Based in Limassol, Cyprus.',
    path: '/about',
  });
  return (
    <div className="page-offset">
      <AboutSection headingLevel={1} />
      <ContactSection />
    </div>
  );
}
