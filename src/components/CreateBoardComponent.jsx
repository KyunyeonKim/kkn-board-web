import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import BoardService from "../service/BoardService";
import BoardForm from "./BoardForm";

function CreateBoardComponent() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ type: "", title: "", contents: "", memberNo: "" });

  const createBoard = (event) => {
    event.preventDefault();
    BoardService.createBoard(form).then(() => navigate("/board"));
  };

  return (
    <BoardForm
      title="새 글 작성"
      value={form}
      onChange={setForm}
      onSubmit={createBoard}
      onCancel={() => navigate("/board")}
      submitLabel="저장"
    />
  );
}

export default CreateBoardComponent;
