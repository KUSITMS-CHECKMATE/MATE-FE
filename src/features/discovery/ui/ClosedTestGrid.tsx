import type { DiscoveryTest } from "../model";
import { ClosedTestCard } from "./ClosedTestCard";

interface Props {
  tests: DiscoveryTest[];
  onSelect: (testId: number) => void;
}

export function ClosedTestGrid({ tests, onSelect }: Props) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-3 px-6 pt-3">
      {tests.map((test) => (
        <ClosedTestCard key={test.id} test={test} onClick={() => onSelect(test.id)} />
      ))}
    </div>
  );
}
