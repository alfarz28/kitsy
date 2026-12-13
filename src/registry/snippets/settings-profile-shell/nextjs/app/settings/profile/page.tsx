import { requireUser } from '@/lib/auth';
import { ProfileForm } from './profile-form';

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <section className="max-w-lg">
      <h1 className="text-xl font-semibold">Profile</h1>
      <ProfileForm defaultName={user.name ?? ''} email={user.email} />
    </section>
  );
}
