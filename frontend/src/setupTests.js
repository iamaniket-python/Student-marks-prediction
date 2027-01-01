import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// jsdom does not have ResizeObserver, which Recharts needs
vi.stubGlobal("ResizeObserver", class {
  observe() {}
  unobserve() {}
  disconnect() {}
});

afterEach(cleanup);