import BrainNav from "@/components/nav/BrainNav";

export default function BrainLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <BrainNav />
      {children}
    </>
  );
}
