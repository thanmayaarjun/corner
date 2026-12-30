import type { LightingId } from '@/shared/types/world';

/** Two or three colors that drift through each other behind the homepage and the steps into the editor. */
export const Ombre = ({ hour }: { hour: LightingId }) => <div className="ombre" data-hour={hour} aria-hidden="true"><i /><i /><i /></div>;
