import { Link } from 'react-router-dom';
import { Contact, Fact, LegalPage } from '../components/LegalPage';

export function Component() {
  return (
    <LegalPage title="Terms of Service">
      <p>These terms are an agreement between you and <Fact of="operator" missing="your name or company" /> (“we”), who runs corner. By using the site you agree to them. If you don’t agree, please don’t use it. If you are under 18, ask a parent or guardian to read them with you.</p>

      <h2>What the site does</h2>
      <p>corner lets you build and play small 3D worlds in your browser. It is free and needs no account.</p>
      <p><strong>Your worlds are not saved.</strong> They are gone when you close or reload the tab, unless you download them. Keeping copies is up to you.</p>

      <h2>What you make is yours</h2>
      <p>You keep all rights you have in the worlds, pictures and text you create. We never receive them, so we claim no license to them. You may use our objects and sample worlds inside what you make, and share the result.</p>

      <h2>What belongs to us</h2>
      <p>The site’s design, code, objects, sample worlds and the corner name and logo belong to us or our licensors, and are protected by copyright and other laws. Apart from the use described above, you may not copy, sell or republish them without permission. Open-source parts keep their own licenses, listed in our <a href="/licenses.txt" target="_blank" rel="noopener">license notices<span className="sr-only"> (opens in a new tab)</span></a>.</p>

      <h2>Fair use of the site</h2>
      <p>Please don’t break the law with the site, disrupt it or its host, try to get around its security, or present it as your own.</p>

      <h2>Copyright complaints</h2>
      <p>If you think something on the site copies your work, contact us at <Contact />. Tell us what the work is, where you saw it and how to reach you.</p>

      <h2>No warranty</h2>
      <p>The site is provided “as is” and “as available”. As far as the law allows, we make no promises, stated or implied, including that it will be fit for a particular purpose, uninterrupted, or free of errors, or that worlds will not be lost.</p>

      <h2>Limitation of liability</h2>
      <p>As far as the law allows, we are not liable for indirect, incidental, special or consequential losses, or for lost data, profits or work, that come from using the site or being unable to use it. Our total liability for any claim is limited to 50 US dollars.</p>
      <p>Nothing here limits liability that can’t legally be limited, such as for fraud, or for death or injury caused by negligence. If you are a consumer, you keep all the rights your local law gives you.</p>

      <h2>Governing law</h2>
      <p>These terms are governed by the laws of <Fact of="governingLaw" missing="state or country" />, and the courts there handle disputes. If you are a consumer, you may also rely on the protections and courts of the place where you live.</p>

      <h2>Changes and ending</h2>
      <p>We may change or close the site. If we change these terms, we will update this page and the date at the top, and the new terms apply from then on. If part of them can’t be enforced, the rest still applies.</p>

      <h2>Contact</h2>
      <p>Contact us at <Contact />. See also the <Link viewTransition to="/privacy">Privacy Policy</Link>.</p>
    </LegalPage>
  );
}
