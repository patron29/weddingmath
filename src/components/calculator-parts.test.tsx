/** @jest-environment jsdom */
import { fireEvent, render, screen } from "@testing-library/react";
import { Answer, Field, Note, Parts, Row } from "./calculator-parts";

describe("Field", () => {
  it("labels its input and reports the typed number", () => {
    const onChange = jest.fn();
    render(<Field label="Rate" prefix="$" suffix="a night" value={100} onChange={onChange} step={0.5} />);
    const input = screen.getByLabelText<HTMLInputElement>("Rate");
    expect(input.value).toBe("100");
    expect(input.min).toBe("0");
    expect(input.step).toBe("0.5");
    expect(screen.getByText("$")).toBeTruthy();
    expect(screen.getByText("a night")).toBeTruthy();
    fireEvent.change(input, { target: { value: "12.5" } });
    expect(onChange).toHaveBeenCalledWith(12.5);
  });

  it("reports an emptied field as no number and shows it empty, not as NaN", () => {
    const onChange = jest.fn();
    const { rerender } = render(<Field label="Rate" value={7} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Rate"), { target: { value: "" } });
    expect(onChange).toHaveBeenCalledWith(NaN);
    rerender(<Field label="Rate" value={NaN} onChange={onChange} />);
    expect(screen.getByLabelText<HTMLInputElement>("Rate").value).toBe("");
  });

  it("keeps two fields with the same label apart", () => {
    render(
      <>
        <Field label="Rate" value={1} onChange={() => {}} />
        <Field label="Rate" value={2} onChange={() => {}} />
      </>
    );
    const inputs = screen.getAllByLabelText<HTMLInputElement>("Rate");
    expect(inputs.map((i) => i.value)).toEqual(["1", "2"]);
    expect(inputs[0].id).not.toBe(inputs[1].id);
  });
});

describe("Answer, Row and Note", () => {
  it("announces the answer with its label", () => {
    render(<Answer label="You receive" value="$1,234" />);
    expect(screen.getByRole("status").textContent).toBe("You receive$1,234");
  });

  it("shrinks a long amount so it stays on one line", () => {
    render(
      <>
        <Answer label="Short" value="$12" />
        <Answer label="Long" value="$1,234,567,890" />
      </>
    );
    // The share of the box width for each character count: 140 / 3 and 140 / 14.
    expect(screen.getByText("$12").style.fontSize).toContain("47cqi");
    expect(screen.getByText("$1,234,567,890").style.fontSize).toContain("10cqi");
  });

  it("shows a row and a note", () => {
    render(
      <>
        <Row label="Per night" value="$99" />
        <Note>Raise the rate.</Note>
      </>
    );
    expect(screen.getByText("Per night").parentElement?.textContent).toBe("Per night$99");
    expect(screen.getByText("Raise the rate.")).toBeTruthy();
  });
});

describe("Parts", () => {
  it("draws only the parts above zero, in proportion, and writes out every part", () => {
    const { container } = render(
      <Parts
        parts={[
          { label: "Yours", amount: 300, tone: "one" },
          { label: "Fee", amount: 0, tone: "two" },
          { label: "Tax", amount: 1, tone: "three" },
        ]}
      />
    );
    const bar = container.querySelector("[aria-hidden]")!;
    expect(Array.from(bar.children, (s) => (s as HTMLElement).style.flexGrow)).toEqual(["300", "1"]);
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Yours$300",
      "Fee$0",
      "Tax$1",
    ]);
  });
});
