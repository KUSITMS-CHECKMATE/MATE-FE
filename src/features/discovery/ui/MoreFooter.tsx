import { ListFooter } from "@toss/tds-mobile";
import { adaptive } from "@toss/tds-colors";

interface Props {
  onClick: () => void;
  /** "expand": 목록 펼치기(더 보기 ↓), "navigate": 전체보기 화면 이동(더 보기 >) */
  variant?: "expand" | "navigate";
}

const VARIANT = {
  expand: { label: "더 보기", icon: "icon-arrow-down-mono" },
  navigate: { label: "더 보기", icon: "icon-arrow-right-mono" },
} as const;

export function MoreFooter({ onClick, variant = "expand" }: Props) {
  const { label, icon } = VARIANT[variant];

  return (
    <ul>
      <ListFooter
        border="full"
        textColor={adaptive.grey600}
        iconColor={adaptive.grey600}
        icon={icon}
        onClick={onClick}
      >
        <ListFooter.Text>{label}</ListFooter.Text>
      </ListFooter>
    </ul>
  );
}
