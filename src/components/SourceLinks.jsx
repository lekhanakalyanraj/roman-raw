import OutsideLink from './OutsideLink';

/** Archive file names, each linking to its page in the archive. */
export default function SourceLinks({ sources }) {
  return sources.map(({ label, href }, index) => (
    <span key={href}>
      {index > 0 && ', '}
      <OutsideLink href={href}>{label}</OutsideLink>
    </span>
  ));
}
