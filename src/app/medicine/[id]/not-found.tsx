import Link from "next/link";

export default function MedicineNotFound() {
  return (
    <div className="message">
      <h1>Medicine not found</h1>
      <p>This label does not exist or was removed.</p>
      <Link href="/">Back to search</Link>
    </div>
  );
}
