import { notFound } from "next/navigation";

/** This route only exists to answer unknown URLs with a real 404, so there is nothing to validate for instant navigation. */
export const instant = false;

export default function CatchAll() {
  notFound();
}
