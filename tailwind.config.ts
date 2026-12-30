import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: { extend: { colors: { paper: '#eef1f8', ink: '#14183a', link: '#3b2fd6', mark: '#ffd84d' } } },
};
export default config;
