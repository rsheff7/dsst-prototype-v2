import { redirect } from 'next/navigation';

// Retired: analyzing a lesson from a PDF is no longer part of this version. Collab starts
// from the unit page; old links to /upload land there. The analysis API is removed too;
// its prompt and rule files stay in src/lib/prompts for reuse.
export default function UploadRetired() {
  redirect('/');
}
