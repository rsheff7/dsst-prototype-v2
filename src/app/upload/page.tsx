import { redirect } from 'next/navigation';

// Retired: analyzing a lesson from a PDF is no longer part of this version. Collab starts
// from the unit page; old links to /upload land there. The analysis API and its generation
// rules stay in the code (src/app/api/analyze), unused by any page.
export default function UploadRetired() {
  redirect('/');
}
