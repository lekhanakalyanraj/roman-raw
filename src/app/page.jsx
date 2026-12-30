import DesktopOnly from '@/components/DesktopOnly';
import Explorer from '@/components/Explorer';

export default function Page() {
  return (
    <DesktopOnly>
      <Explorer />
    </DesktopOnly>
  );
}
