/** A link to another website. Opens in a new tab, so nobody loses their place in the sky. */
export default function OutsideLink({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener">
      {children}
    </a>
  );
}
