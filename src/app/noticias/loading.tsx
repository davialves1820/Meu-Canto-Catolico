import { NoticiasSkeleton } from "@/components/ui/skeletons";

export default function Loading() {
  return (
    <div className="max-w-[1200px] mx-auto px-5 md:px-16 py-12">
      <NoticiasSkeleton />
    </div>
  );
}
