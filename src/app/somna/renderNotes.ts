import type { Annotation } from "@/components/AnnotatedRender";

// Part names for the Final design renders, with where each part is (pixels of a 2000 x 1125
// render). Wording comes from the old labelled renders (Group-63, Group-62, Group-64).
// Don't paraphrase the labels.

export const TOP_NOTES: Annotation[] = [
  { label: "Humidifier tank", spot: [1040, 325] },
  { label: "Water tank indicator", spot: [1040, 481] },
  { label: "Power indicator", spot: [1044, 812] },
  { label: "Filter gate", spot: [906, 822] },
];

export const SIDE_NOTES: Annotation[] = [
  { label: "Hidden display", spot: [743, 385] },
  { label: "Motor unit", spot: [655, 640] },
  { label: "Fabric pull tab", spot: [1440, 400] },
  { label: "Airway outlet", spot: [1494, 545] },
  { label: "Heating plate", spot: [1243, 675] },
];

export const TANK_NOTES: Annotation[] = [{ label: "Humidifier Tank", spot: [1060, 260] }];
