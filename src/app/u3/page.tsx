import { redirect } from 'next/navigation';

// Retired as a starting point (Dec 13): the welcome page leads to every unit, Unit 3 included.
// The legacy Unit 3 lesson pages (/u3/<lesson>) still open.
export default function U3UnitPage() {
  redirect('/');
}
