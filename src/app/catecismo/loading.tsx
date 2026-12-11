import { BibleIndexSkeleton } from "@/components/ui/skeletons";

export default function Loading() {
  return (
    <div className="max-w-5xl mx-auto px-5 md:px-8 py-12">
      <BibleIndexSkeleton />
    </div>
  );
}
