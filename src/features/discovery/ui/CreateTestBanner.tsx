import { Button, ListRow } from "@toss/tds-mobile";
import { adaptive } from "@toss/tds-colors";

interface Props {
  onCreate: () => void;
}

export function CreateTestBanner({ onCreate }: Props) {
  return (
    <ListRow
      left={
        <ListRow.AssetImage
          src="https://static.toss.im/2d-icons/emoji/png/4x/u1F4AC.png"
          shape="squircle"
          backgroundColor={adaptive.greyOpacity100}
          size="xsmall"
        />
      }
      contents={
        <ListRow.Texts
          type="2RowTypeF"
          top="사용자 의견이 필요하다면"
          topProps={{ color: adaptive.grey500 }}
          bottom="테스트 등록해볼까요?"
          bottomProps={{ color: adaptive.grey800, fontWeight: "bold" }}
        />
      }
      right={<Button size="small" onClick={onCreate}>테스트 만들기</Button>}
      verticalPadding="xlarge"
    />
  );
}
