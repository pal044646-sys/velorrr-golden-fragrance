import logo from "@/assets/ittrafa-logo.jpg";

export function Logo({ className = "h-14" }: { className?: string }) {
  return (
    <img
      src={logo}
      alt="Ittrafa"
      width={384}
      height={256}
      className={`${className} w-auto rounded-sm object-contain`}
    />
  );
}
