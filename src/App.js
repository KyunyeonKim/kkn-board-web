// 최상위 컴포넌트: 헤더 · 본문(라우트) · 푸터 레이아웃
import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import HeaderComponent from "./components/HeaderComponent";
import FooterComponent from "./components/FooterComponent";
import ListBoardComponent from "./components/ListBoardComponent";
import CreateBoardComponent from "./components/CreateBoardComponent";
import ReadBoardComponent from "./components/ReadBoardComponent";
import EditBoardComponent from "./components/EditBoardComponent";

function App() {
  return (
    <Router>
      {/* min-h-screen + flex-col: 내용이 짧아도 푸터가 화면 맨 아래에 붙는다 */}
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
        <HeaderComponent />
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
          <Routes>
            <Route path="/" element={<ListBoardComponent />} />
            <Route path="/board" element={<ListBoardComponent />} />
            <Route path="/create-board" element={<CreateBoardComponent />} />
            <Route path="/read-board/:no" element={<ReadBoardComponent />} />
            <Route path="/edit/:no" element={<EditBoardComponent />} />
          </Routes>
        </main>
        <FooterComponent />
      </div>
    </Router>
  );
}

export default App;
