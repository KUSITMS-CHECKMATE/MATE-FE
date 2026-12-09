import type { DiscoveryTest } from "../model";
import { ClosedTestGrid } from "./ClosedTestGrid";
import { MoreFooter } from "./MoreFooter";
import { SectionHeader } from "./SectionHeader";

interface Props {
  tests: DiscoveryTest[];
  hasMore: boolean;
  onSelect: (testId: number) => void;
  onMore: () => void;
}

export function ClosedTestSection({ tests, hasMore, onSelect, onMore }: Props) {
  if (tests.length === 0) return null;

  return (
    <section className="flex flex-col">
      <SectionHeader title={"종료됐지만\n이런 테스트도 있었어요"} />
      <ClosedTestGrid tests={tests} onSelect={onSelect} />
      {hasMore && <MoreFooter variant="navigate" onClick={onMore} />}
    </section>
  );
}
