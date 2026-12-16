import useEditorialMotion from "../../hooks/useEditorialMotion";

export default function ScrollReveal({ children }) {
  const ref = useEditorialMotion({ blocks: ":scope" });
  return <div ref={ref}>{children}</div>;
}
