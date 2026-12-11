// 게시판 종류 — 목록·상세·폼이 같은 표를 쓰도록 한 곳에 둔다
export const BOARD_TYPES = [
  { value: 1, label: "자유게시판", badge: "bg-sky-100 text-sky-700" },
  { value: 2, label: "질문과 답변", badge: "bg-amber-100 text-amber-700" },
];

export function boardType(value) {
  return (
    BOARD_TYPES.find((t) => t.value === Number(value)) || {
      label: "타입 미지정",
      badge: "bg-slate-100 text-slate-600",
    }
  );
}
