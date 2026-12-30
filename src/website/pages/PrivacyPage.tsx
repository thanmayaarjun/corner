import { Link } from 'react-router-dom';
import { OPTIONAL_SCRIPTS } from '@/shared/consent/consent';
import { Contact, Fact, LegalPage } from '../components/LegalPage';

export function Component() {
  return (
    <LegalPage title="Privacy Policy">
      <p>corner has no accounts, no ads and no database. What you build stays on your device. This page explains the little that is left.</p>
      <p>The site is run by <Fact of="operator" missing="your name or company" />, who is the data controller. Contact: <Contact />.</p>

      <h2>What stays on your device</h2>
      <ul>
        <li><strong>Your worlds.</strong> They are held in your browser’s memory and are gone when you close or reload the tab. We never receive them.</li>
        <li><strong>Files you download or open.</strong> They are written and read by your browser. They aren’t uploaded.</li>
        <li><strong>Your settings.</strong> Graphics, motion, sound and keyboard choices, and the look of your character, are kept in your browser’s local storage under “corner-preferences”, so the site can remember them. They stay until you clear this site’s data in your browser.</li>
      </ul>

      <h2>What our host receives</h2>
      <p>The site’s files are served by <Fact of="host" missing="hosting company" />. Like any web server, it receives your IP address, browser type, the address of the page you asked for and the time. This is needed to deliver the site and keep it secure. We don’t use it to identify you or build a profile. The host decides how long it keeps these records, and its own privacy policy explains that.</p>
      <p>If you contact us, we receive your message and the name or address you send it from. We use them to reply, and keep them only as long as the matter needs.</p>

      <h2>Cookies and analytics</h2>
      {OPTIONAL_SCRIPTS.length === 0
        ? <p>We don’t set cookies or use analytics. The settings above are stored because you chose them, which doesn’t need consent. If we ever add analytics or another optional tool, it will stay off until you agree to it.</p>
        : <><p>These optional tools stay off until you agree to them. Your answer is stored in your browser under “corner-consent” for one year. You can change it in <Link viewTransition to="/settings#privacy">Settings</Link>.</p><ul>{OPTIONAL_SCRIPTS.map((s) => <li key={s.id}><strong>{s.name}</strong> from {s.provider}. {s.purpose}</li>)}</ul></>}
      <p>We don’t show ads. We also honor the Global Privacy Control signal from your browser.</p>

      <h2>If you are in the EEA, UK or Switzerland</h2>
      <p>Under the GDPR, we rely on legitimate interests to deliver and protect the site and to answer your messages, and on consent for any optional tool. You can ask to see, correct, delete, restrict or receive your personal data, and you can object to its use. You can withdraw consent at any time. You can also complain to your local data protection authority.</p>
      <p>Our host may process server records in another country. Where the law requires it, transfers rely on safeguards such as the European Commission’s standard contractual clauses.</p>

      <h2>If you are in California</h2>
      <p>Under the CCPA and CPRA, the categories of personal information involved are identifiers (IP address, and your contact details if you write to us) and internet activity (server records). They come from your device or from you, and are disclosed only to our host, to run the site.</p>
      <p>We don’t sell personal information or share it for cross-context behavioral advertising, and we don’t collect sensitive personal information. You can ask to know, correct or delete what we hold, yourself or through an agent. We won’t treat you differently for asking.</p>

      <h2>Making a request</h2>
      <p>Contact us at <Contact />. We reply within one month, or within 45 days for California requests. We may need to check that the request is really from you. We hold so little that we often can’t link any of it to a person.</p>

      <h2>Children</h2>
      <p>The site doesn’t ask anyone for personal information, including children under 13. If a child has written to us, a parent can ask us to delete the message.</p>

      <h2>Changes</h2>
      <p>If this policy changes, we will update this page and the date at the top.</p>
    </LegalPage>
  );
}
