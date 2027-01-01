import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, expect, test, vi } from "vitest";
import api from "./api";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";

vi.mock("./api", () => ({ default: { get: vi.fn(), post: vi.fn() } }));

beforeEach(() => vi.resetAllMocks());

const show = (page) => render(<MemoryRouter>{page}</MemoryRouter>);

test("register rejects different passwords", async () => {
  const user = userEvent.setup();
  show(<Register />);
  await user.type(screen.getByLabelText("Username"), "asha");
  await user.type(screen.getByLabelText("Password (min 8)"), "Str0ng-pass-1");
  await user.type(screen.getByLabelText("Confirm password"), "Str0ng-pass-2");
  await user.click(screen.getByRole("button", { name: "Register" }));
  expect(screen.getByText("Passwords match nahi kar rahe")).toBeTruthy();
  expect(api.post).not.toHaveBeenCalled();
});

test("login sends credentials and shows server error", async () => {
  api.post.mockRejectedValue({ response: { data: { detail: "Wrong password" } } });
  const user = userEvent.setup();
  show(<Login />);
  await user.type(screen.getByLabelText("Username"), "asha");
  await user.type(screen.getByLabelText("Password"), "wrong-pass");
  await user.click(screen.getByRole("button", { name: "Login" }));
  expect(await screen.findByText("Wrong password")).toBeTruthy();
  expect(api.post).toHaveBeenCalledWith("/auth/login/", { username: "asha", password: "wrong-pass" });
});

test("dashboard shows statistics", async () => {
  api.get.mockResolvedValue({
    data: { total_students: 3, average_predicted: 72.5, needs_support: 1, distribution: [] },
  });
  show(<Dashboard />);
  expect(await screen.findByText("72.5")).toBeTruthy();
  expect(screen.getByText("3")).toBeTruthy();
});

test("dashboard shows an error when the API fails", async () => {
  api.get.mockRejectedValue(new Error("Network Error"));
  show(<Dashboard />);
  expect(await screen.findByText("Network Error")).toBeTruthy();
});