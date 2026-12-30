import { Link } from 'react-router-dom';
import { Contact, LegalPage } from '../components/LegalPage';

export function Component() {
  return (
    <LegalPage title="Accessibility Statement">
      <p>We want everyone to be able to build and play here. Our goal is the Web Content Accessibility Guidelines (WCAG) 2.1, level AA. The site partly meets it: most of it does, and the exceptions we know of are listed below.</p>

      <h2>What helps</h2>
      <ul>
        <li>Every page, the editor and Play can be used with a keyboard. In Play, press Tab to reach a list of things you can use.</li>
        <li>Changes in the editor are announced to screen readers.</li>
        <li><Link viewTransition to="/settings">Settings</Link> can reduce motion, turn sound off and turn off single-letter shortcuts.</li>
        <li>Text and controls are designed to meet the contrast level for AA.</li>
      </ul>

      <h2>What we know is missing</h2>
      <ul>
        <li>The 3D view is a picture. A screen reader gets names, positions and actions, but no full description of how a room looks.</li>
        <li>People can choose any colors for their worlds, so what is inside a world may have low contrast.</li>
        <li>Walking the character to an exact spot relies on seeing the room.</li>
      </ul>

      <h2>How we checked</h2>
      <p>We tested the site ourselves with an automated checker, a keyboard and different screen sizes. It hasn’t been audited by an outside specialist, or tested with every screen reader.</p>

      <h2>Ask for help</h2>
      <p>If something doesn’t work for you, or you need it another way, contact us at <Contact />. Tell us the page, what happened, and which browser or assistive technology you use. We aim to reply within 5 working days.</p>
    </LegalPage>
  );
}
