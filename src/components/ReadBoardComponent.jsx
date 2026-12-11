import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import BoardService from "../service/BoardService";
import { boardType } from "./boardTypes";

function ReadBoardComponent() {
  const [board, setBoard] = useState(null);
  const navigate = useNavigate();
  const { no } = useParams();

  useEffect(() => {
    BoardService.getOneBoard(no).then((res) => setBoard(res.data));
  }, [no]);

  const deleteBoard = () => {
    if (!window.confirm("이 글을 삭제할까요?")) return;
    BoardService.deleteBoard(no).then(() => navigate("/board"));
  };

  if (!board) {
    return <p className="py-10 text-center text-slate-400">불러오는 중…</p>;
  }

  const t = boardType(board.type);

  return (
    <article className="card mx-auto max-w-2xl">
      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${t.badge}`}>{t.label}</span>
      <h1 className="mt-3 text-2xl font-bold">{board.title}</h1>

      <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
        <div><dt className="inline">작성자 </dt><dd className="inline">{board.memberNo}</dd></div>
        {board.createdTime && <div><dt className="inline">작성 </dt><dd className="inline">{board.createdTime}</dd></div>}
        {board.updatedTime && <div><dt className="inline">수정 </dt><dd className="inline">{board.updatedTime}</dd></div>}
      </dl>

      {/* whitespace-pre-wrap: 입력한 줄바꿈을 그대로 보여 준다 */}
      <div className="mt-6 min-h-[8rem] whitespace-pre-wrap border-t border-slate-100 pt-6 leading-relaxed">
        {board.contents}
      </div>

      <div className="mt-8 flex justify-between border-t border-slate-100 pt-4">
        <button className="btn-ghost" onClick={() => navigate("/board")}>목록</button>
        <div className="flex gap-2">
          <button className="btn-success" onClick={() => navigate(`/edit/${no}`)}>수정</button>
          <button className="btn-danger" onClick={deleteBoard}>삭제</button>
        </div>
      </div>
    </article>
  );
}

export default ReadBoardComponent;
