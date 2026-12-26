"use client";

import { catchError } from "next/error";
import { LoadError } from "./load-error";

/** Shows an error in place of its children, so the search box stays usable. */
export const ErrorMessage = catchError((_props: object, { retry }) => (
  <LoadError retry={retry} />
));
