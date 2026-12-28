// In order of the light, and of how a garden usually starts: one pot, then care, then a plan, then a build.
export const SCENES = [
  {
    time: 'Morning', photo: 'window-morning', position: '62% 50%', tone: 'light',
    title: 'Start with one pot.',
    text: 'A cactus on a bright sill asks for very little. Pick one and see how it goes.',
    link: { to: '/shop', label: 'Choose a plant' },
  },
  {
    time: 'Midday', photo: 'raised-beds', position: '50% 62%', tone: 'dark',
    title: 'Learn what it needs.',
    text: 'Our garden experts write plain guides to light, water and soil.',
    link: { to: '/blog', label: 'Read the care guides' },
  },
  {
    time: 'Afternoon', photo: 'desert-house', position: '40% 60%', tone: 'dark',
    title: 'Plan the whole plot.',
    text: 'Send a photo of your space and compare layouts that could suit it.',
    link: { to: '/design', label: 'Upload a photo' },
  },
  {
    time: 'Dusk', photo: 'rooftop-dusk', position: '50% 55%', tone: 'dark',
    title: 'Let our team build it.',
    text: 'Pick a layout and request it. A gardening team takes the job from there.',
    link: { to: '/design', label: 'Browse garden layouts' },
  },
];
