import { records, crewEnabled } from "../lib/store";
export { default } from "./index";
export async function getServerSideProps({ params, res }: any) {
  res.setHeader("Cache-Control", "private,no-store");
  if (!/^[a-f0-9]{40}$/.test(params.id)) return { notFound: true };
  const [card] = await records(params.id);
  return card
    ? { props: { card, crew: await crewEnabled() } }
    : { notFound: true };
}
