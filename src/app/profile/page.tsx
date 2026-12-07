import { ProfileForm } from "@/components/ProfileForm";

export default function ProfilePage() {
  return (
    <>
      <header className="bg-maroon-700 px-4 pb-5 pt-6 text-cream">
        <p className="text-sm font-semibold uppercase tracking-wide text-gold-200">Step 1 of 2</p>
        <h1 className="font-display text-2xl font-bold">Your wedding</h1>
        <p className="text-cream/80">Tell us a little about the big day.</p>
      </header>
      <main className="flex-1 px-4 py-4">
        <ProfileForm />
      </main>
    </>
  );
}
