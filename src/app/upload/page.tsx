import { redirect } from 'next/navigation';

// Retired: analyzing a lesson from a PDF is no longer part of this version. Collab starts
// from the unit page; old links to /upload land there. The analysis API, its prompts and
// the pages for uploaded lessons are removed: the app runs on IM's teacher edition only.
export default function UploadRetired() {
  redirect('/');
}
