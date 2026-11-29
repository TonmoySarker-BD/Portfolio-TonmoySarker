import { redirect } from 'next/navigation';

export default async function EditProjectRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/dashboard/projects?edit=${encodeURIComponent(id)}`);
}
