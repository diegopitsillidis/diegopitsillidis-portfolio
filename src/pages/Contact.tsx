import ContactSection from '../sections/ContactSection';
import { usePageMeta } from '../usePageMeta';

export default function Contact() {
  usePageMeta({
    title: 'Contact Diego Pitsillidis | Websites, SEO & Engineering',
    description:
      'Start a website, Shopify, SEO or ads project, or get in touch about an engineering role. Based in Limassol, Cyprus, working with clients everywhere.',
    path: '/contact',
  });
  return (
    <div className="page-offset">
      <ContactSection headingLevel={1} />
    </div>
  );
}
