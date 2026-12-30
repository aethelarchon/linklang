# LinkLang: The URL is the Program

Tiny apps (Brainfuck, Whitespace, calculator, form, poll, text) stored in the URL fragment.

    pnpm install
    pnpm dev      # http://localhost:3000
    pnpm test
    pnpm build    # static site in out/

Deploy `out/` to the root of any static host.
Format: `/#p=base64url(lz(JSON))`, where JSON is `{ v: 1, t, d }`. Maximum 8KB.
Limits: 1,000,000 steps; 30,000 tape cells, stack entries and heap addresses.
Brainfuck cells are 8-bit and wrap; end of input reads 0.
In Whitespace, end of input reads -1 for characters.
