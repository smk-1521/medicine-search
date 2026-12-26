"use client";

import { LoadError } from "@/components/load-error";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return <LoadError retry={retry} />;
}
