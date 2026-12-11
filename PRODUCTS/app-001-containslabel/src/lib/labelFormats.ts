// Printable label layouts. Sizes in inches; sheets are US Letter (8.5 x 11).

export type LabelFormat = {
  id: string;
  name: string;
  hint: string;
  kind: "sheet" | "roll";
  width: number; // label width (in)
  height: number; // label height (in)
  cols: number;
  rows: number;
  marginTop: number;
  marginLeft: number;
  gapX: number;
  gapY: number;
};

export const LABEL_FORMATS: LabelFormat[] = [
  {
    id: "avery-5160",
    name: 'Avery 5160 / 8160 (1" x 2⅝", 30 per sheet)',
    hint: "Cheapest option. Any office printer.",
    kind: "sheet",
    width: 2.625, height: 1, cols: 3, rows: 10,
    marginTop: 0.5, marginLeft: 0.1875, gapX: 0.125, gapY: 0,
  },
  {
    id: "avery-5163",
    name: 'Avery 5163 / 8163 (2" x 4", 10 per sheet)',
    hint: "Room for the full ingredient list.",
    kind: "sheet",
    width: 4, height: 2, cols: 2, rows: 5,
    marginTop: 0.5, marginLeft: 0.15625, gapX: 0.1875, gapY: 0,
  },
  {
    id: "avery-22806",
    name: 'Avery 22806 (2" x 2" square, 12 per sheet)',
    hint: "Good for cup lids and pastry boxes.",
    kind: "sheet",
    width: 2, height: 2, cols: 3, rows: 4,
    marginTop: 0.625, marginLeft: 0.625, gapX: 0.625, gapY: 0.5,
  },
  {
    id: "roll-2x1",
    name: '2" x 1" roll (Brother, Zebra, DYMO, Rollo)',
    hint: "One label per page. Set the printer paper size to 2 x 1 in.",
    kind: "roll",
    width: 2, height: 1, cols: 1, rows: 1,
    marginTop: 0, marginLeft: 0, gapX: 0, gapY: 0,
  },
  {
    id: "roll-2x2",
    name: '2" x 2" roll (thermal printers)',
    hint: "One label per page. Set the printer paper size to 2 x 2 in.",
    kind: "roll",
    width: 2, height: 2, cols: 1, rows: 1,
    marginTop: 0, marginLeft: 0, gapX: 0, gapY: 0,
  },
];

export function getFormat(id: string | null | undefined) {
  return LABEL_FORMATS.find((f) => f.id === id) ?? LABEL_FORMATS[0];
}
