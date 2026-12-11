import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import BoardService from "../service/BoardService";
import BoardForm from "./BoardForm";

function EditBoardComponent() {
  const navigate = useNavigate();
  const { no } = useParams();
  const [form, setForm] = useState({ type: "", title: "", contents: "", memberNo: "" });

  useEffect(() => {
    BoardService.getOneBoard(no).then((res) => {
      const { type, title, contents, memberNo } = res.data;
      setForm({ type: type ?? "", title: title ?? "", contents: contents ?? "", memberNo: memberNo ?? "" });
    });
  }, [no]);

  const updateBoard = (event) => {
    event.preventDefault();
    BoardService.updateBoard(no, form).then(() => navigate(`/read-board/${no}`));
  };

  return (
    <BoardForm
      title={`글 수정 #${no}`}
      value={form}
      onChange={setForm}
      onSubmit={updateBoard}
      onCancel={() => navigate(`/read-board/${no}`)}
      submitLabel="수정"
    />
  );
}

export default EditBoardComponent;
