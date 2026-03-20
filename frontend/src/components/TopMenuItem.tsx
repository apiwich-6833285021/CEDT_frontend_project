import Link from "next/link";

export default function TopMenuItem({ title, pageRef }: { title: string, pageRef: string }) {
    return (
        <Link href={pageRef} className="flex items-center h-full px-2 text-white hover:text-gray-300 font-semibold text-sm transition">
            {title}
        </Link>
    );
}