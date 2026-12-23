// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { Countdown } from "./Countdown";
it("rounds fractional seconds up until the deadline", () => {
  const view = render(<Countdown full={60000} left={59999} round={0} />);
  expect(view.getByRole("timer").textContent).toBe("01:00");
  view.rerender(<Countdown full={60000} left={1} round={0} />);
  expect(view.getByRole("timer").textContent).toBe("00:01");
});
