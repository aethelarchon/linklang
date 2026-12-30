export default function About() {
  return (
    <article className="max-w-prose space-y-3">
      <h1 className="text-3xl font-bold">How it works</h1>
      <p>Your app is turned into JSON, compressed, and placed after the # in the link.</p>
      <p>Browsers do not send that part to the server, and everything runs on your device.</p>
      <p>There is no database, account, or API.</p>
      <p>A link is not encrypted: anyone who has it can read its contents, so do not put secrets in it.</p>
      <p>Links can also stay in browser history and chat apps.</p>
    </article>
  );
}
