/** The name beside it says what it shows, so screen readers can skip the picture. `size` is "small" or "large". */
export default function SightImage({ sightId, size = 'small' }) {
  const folder = size === 'large' ? 'sights/large' : 'sights';
  return <img src={`/data/${folder}/${sightId}.webp`} alt="" loading="lazy" />;
}
