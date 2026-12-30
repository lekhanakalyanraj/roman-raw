import { SOURCE_NAMES } from '@/content/sourceNames';
import OutsideLink from './OutsideLink';

const ANY_NAME = new RegExp(`(${Object.keys(SOURCE_NAMES).join('|')})`); // longer names come first in the list

/** Plain text in which every source, such as NASA or MAST, links to its official page. */
export default function LinkedText({ children }) {
  return children.split(ANY_NAME).map((part, index) =>
    SOURCE_NAMES[part] ? (
      <OutsideLink key={index} href={SOURCE_NAMES[part]}>
        {part}
      </OutsideLink>
    ) : (
      part
    ),
  );
}
