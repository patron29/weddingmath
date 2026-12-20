import { readNumbers, writeNumbers } from "./share";

const known = { rate: 129, nights: 3 };

describe("numbers in the address", () => {
  it("gives back what was written", () => {
    const values = { rate: 99.5, nights: 4 };
    expect(readNumbers(`#${writeNumbers(values)}`, known)).toEqual(values);
  });

  it("keeps an emptied field empty", () => {
    expect(writeNumbers({ rate: NaN, nights: 3 })).toBe("rate=&nights=3");
    expect(readNumbers("#rate=&nights=3", known)).toEqual({ rate: NaN, nights: 3 });
  });

  it("ignores unknown names and values that are not numbers", () => {
    expect(readNumbers("#rate=abc&nights=1e999&other=5", known)).toEqual({});
    expect(readNumbers("", known)).toEqual({});
    expect(readNumbers("#how-it-works", known)).toEqual({});
  });
});
