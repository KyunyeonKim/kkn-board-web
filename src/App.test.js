import { render, screen } from "@testing-library/react";
import App from "./App";

test("헤더에 서비스 이름이 보인다", () => {
  render(<App />);
  expect(screen.getByText("kkn-board")).toBeInTheDocument();
});
