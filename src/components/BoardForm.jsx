// 글쓰기·수정 화면이 같이 쓰는 입력 폼
import React from "react";
import { BOARD_TYPES } from "./boardTypes";

function BoardForm({ title, value, onChange, onSubmit, onCancel, submitLabel }) {
  const handle = (field) => (event) => onChange({ ...value, [field]: event.target.value });

  return (
    <div className="card mx-auto max-w-2xl">
      <h2 className="mb-6 text-xl font-bold">{title}</h2>
      <form onSubmit={onSubmit} className="space-y-5">
        <div>
          <label htmlFor="type" className="label">게시판</label>
          <select id="type" className="input" value={value.type} onChange={handle("type")} required>
            <option value="" disabled>선택하세요</option>
            {BOARD_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="title" className="label">제목</label>
          <input id="title" type="text" className="input" placeholder="제목을 입력하세요"
            value={value.title} onChange={handle("title")} required />
        </div>
        <div>
          <label htmlFor="contents" className="label">내용</label>
          <textarea id="contents" rows={10} className="input resize-y" placeholder="내용을 입력하세요"
            value={value.contents} onChange={handle("contents")} required />
        </div>
        <div>
          <label htmlFor="memberNo" className="label">작성자 번호</label>
          <input id="memberNo" type="number" className="input" placeholder="예: 1"
            value={value.memberNo} onChange={handle("memberNo")} required />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-ghost" onClick={onCancel}>취소</button>
          <button type="submit" className="btn-primary">{submitLabel}</button>
        </div>
      </form>
    </div>
  );
}

export default BoardForm;
