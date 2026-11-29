import { redirect } from 'next/navigation';

export default function NewProjectRedirectPage() {
  redirect('/dashboard/projects?new=1');
}
