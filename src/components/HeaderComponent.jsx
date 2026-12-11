import React from "react";
import { Link } from "react-router-dom";

function HeaderComponent() {
  return (
    <header className="border-b border-slate-800 bg-slate-900">
      <nav className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        {/* <a href> 대신 <Link>: 페이지를 새로 불러오지 않고 화면만 바꾼다 (SPA) */}
        <Link to="/board" className="text-lg font-bold tracking-tight text-white hover:text-indigo-300">
          kkn-board
        </Link>
        <Link to="/create-board" className="text-sm text-slate-300 hover:text-white">
          글쓰기
        </Link>
      </nav>
    </header>
  );
}

export default HeaderComponent;
