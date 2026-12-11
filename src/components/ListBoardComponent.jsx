import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BoardService from "../service/BoardService";
import { boardType } from "./boardTypes";

function ListBoardComponent() {
  const navigate = useNavigate();
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    BoardService.getBoards()
      .then((res) => setBoards(res.data))
      .catch(() => setError("게시글을 불러오지 못했어요."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">게시판</h1>
        <button className="btn-primary" onClick={() => navigate("/create-board")}>글쓰기</button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="w-20 px-4 py-3">번호</th>
              <th className="w-32 px-4 py-3">게시판</th>
              <th className="px-4 py-3">제목</th>
              <th className="w-24 px-4 py-3 text-right">작성자</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && (
              <tr><td colSpan={4} className="px-4 py-10 text-center text-slate-400">불러오는 중…</td></tr>
            )}
            {error && (
              <tr><td colSpan={4} className="px-4 py-10 text-center text-rose-600">{error}</td></tr>
            )}
            {!loading && !error && boards.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-10 text-center text-slate-400">아직 글이 없어요. 첫 글을 써 보세요.</td></tr>
            )}
            {boards.map((board) => {
              const t = boardType(board.type);
              return (
                <tr key={board.no} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-500">{board.no}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${t.badge}`}>{t.label}</span>
                  </td>
                  <td className="px-4 py-3">
                    <Link to={`/read-board/${board.no}`} className="font-medium text-slate-900 hover:text-indigo-600">
                      {board.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-right text-slate-500">{board.memberNo}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default ListBoardComponent;
