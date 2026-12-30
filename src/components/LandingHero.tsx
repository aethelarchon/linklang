export default function LandingHero() {
  return (
    <header className="space-y-4 py-10">
      <h1 className="text-5xl font-black tracking-tight sm:text-7xl">LinkLang</h1>
      <p className="text-2xl">The URL is the Program</p>
      <p className="break-all font-mono text-sm text-ink/60">https://your.site/<mark className="bg-mark">#p=the_whole_app_lives_here</mark></p>
      <a href="#build" className="btn inline-block">Build a link</a>
    </header>
  );
}
