import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import { LandingPage } from "./LandingPage";

const renderPage = () =>
  render(
    <MemoryRouter>
      <LandingPage />
    </MemoryRouter>
  );

describe("LandingPage", () => {
  it("links to registration and login", () => {
    renderPage();

    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Create a student account" })[0]).toHaveAttribute(
      "href",
      "/register"
    );
    expect(screen.getAllByRole("link", { name: "Log in" })[0]).toHaveAttribute("href", "/login");
  });

  it("lets a visitor request a PC, approve it as staff and see it on the seat map", async () => {
    const user = userEvent.setup();
    renderPage();
    const demo = within(screen.getByRole("region", { name: "Try a booking" }));

    expect(demo.getByRole("button", { name: "Send request" })).toBeDisabled();
    await user.click(demo.getByRole("button", { name: "PC-07, free" }));
    await user.click(demo.getByRole("button", { name: "Send request" }));
    expect(demo.getByRole("button", { name: /^PC-07, Your request/ })).toBeInTheDocument();

    await user.click(demo.getByRole("button", { name: "Review it as lab staff" }));
    const request = within(demo.getByText(/^You, /).closest("li") as HTMLElement);
    await user.click(request.getByRole("button", { name: "Approve" }));
    await user.click(demo.getByRole("button", { name: "Back to the seat map" }));

    expect(demo.getByText("Approved")).toBeInTheDocument();
    expect(demo.getByRole("button", { name: /^PC-07, Your booking/ })).toBeInTheDocument();
  });

  it("refuses the whole room while any PC is booked", async () => {
    const user = userEvent.setup();
    renderPage();
    const demo = within(screen.getByRole("region", { name: "Try a booking" }));

    await user.click(demo.getByRole("checkbox", { name: "Book the whole room instead" }));

    expect(demo.getByText(/^The room already has a booking/)).toBeInTheDocument();
    expect(demo.getByRole("button", { name: "Send request" })).toBeDisabled();
  });
});
