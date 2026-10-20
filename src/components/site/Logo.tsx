import logo from "@/assets/logo.png";

export function Logo({ className = "h-9" }: { className?: string }) {
  return <img src={logo} alt="VELORRR" width={1536} height={512} className={`${className} w-auto object-contain`} />;
}
