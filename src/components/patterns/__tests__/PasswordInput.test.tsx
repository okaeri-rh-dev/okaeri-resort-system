import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";

import { PasswordInput } from "@/components/patterns";

describe("PasswordInput", () => {
  it("starts hidden and toggles between hidden and shown", async () => {
    render(<PasswordInput aria-label="Password" defaultValue="secret" />);
    const field = screen.getByLabelText("Password", { selector: "input" });
    const toggle = screen.getByRole("button", { name: "Show password" });

    expect(field).toHaveAttribute("type", "password");
    expect(toggle).toHaveAttribute("aria-pressed", "false");

    await userEvent.click(toggle);
    expect(field).toHaveAttribute("type", "text");
    expect(toggle).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(toggle);
    expect(field).toHaveAttribute("type", "password");
  });

  it("does not submit the form it sits in", async () => {
    let submitted = false;
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submitted = true;
        }}
      >
        <PasswordInput aria-label="Password" />
      </form>
    );

    await userEvent.click(screen.getByRole("button", { name: "Show password" }));

    expect(submitted).toBe(false);
  });

  it("has no axe violations", async () => {
    const { container } = render(<PasswordInput aria-label="Password" />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
