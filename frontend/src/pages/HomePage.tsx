import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Works from '../components/Works';
import Services from '../components/Services';
import Instagram from '../components/Instagram';
import Testimonials from '../components/Testimonials';
import Contact from '../components/Contact';
import Footer from '../components/Footer';

/**
 * Página inicial — o site público da Luiza.
 *
 * Monta a experiência Cinema Noir na ordem definida: abertura pela lente
 * (hero), quem ela é (sobre), o que já filmou (trabalhos), o que oferece
 * (serviços), a vitrine viva (instagram), a prova social (depoimentos) e
 * o convite para conversar (contato).
 */
export default function HomePage() {
  return (
    <>
      <Navbar />
      <Hero />
      <About />
      <Works />
      <Services />
      <Instagram />
      <Testimonials />
      <Contact />
      <Footer />
    </>
  );
}
