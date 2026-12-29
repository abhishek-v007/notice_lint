// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { App } from "./main";
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it("analyzes edits live and clears the editor", () => {
  render(<App />);
  const editor = screen.getByLabelText("Notice text");
  fireEvent.change(editor, { target: { value: "Please review." } });
  expect(
    screen.getByLabelText("Phishability score").getAttribute("value"),
  ).toBe("34");
  fireEvent.click(screen.getByRole("button", { name: "Clear" }));
  expect(screen.getByText("Unscored")).toBeTruthy();
});
it("compares the featured fixture", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Try revision" }));
  expect(screen.getByText("94 → 8")).toBeTruthy();
  expect(screen.getByLabelText("Line differences")).toBeTruthy();
});
it("selects evidence in the editor", () => {
  render(<App />);
  fireEvent.click(
    screen.getByRole("button", { name: /https:\/\/example.com\/login/ }),
  );
  const editor = screen.getByLabelText("Notice text") as HTMLTextAreaElement;
  expect(editor.value.slice(editor.selectionStart, editor.selectionEnd)).toBe(
    "https://example.com/login",
  );
});
it("previews actual score impact without editing the original", () => {
  render(<App />);
  const container = screen.getByText("Relative countdown").closest("article")!;
  fireEvent.click(
    within(container).getByRole("button", { name: "Preview an edit" }),
  );
  fireEvent.change(within(container).getByRole("textbox"), {
    target: { value: "by 15 January 2027" },
  });
  expect(screen.getByText("Score preview: 94 → 78")).toBeTruthy();
  expect(
    (screen.getByLabelText("Notice text") as HTMLTextAreaElement).value,
  ).toContain("within 48 hours");
});
it("persists only rule settings and updates the score", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Rules" }));
  fireEvent.click(screen.getByLabelText("Enable NL01"));
  expect(screen.getByText("Customized")).toBeTruthy();
  expect(localStorage.length).toBe(1);
  expect(localStorage.getItem("noticelint-config")).not.toContain(
    "https://example.com",
  );
});
