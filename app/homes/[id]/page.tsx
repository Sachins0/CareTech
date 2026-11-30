import { HomeDetail } from "@/components/home-detail";

interface HomeDetailPageProps {
  params: Promise<{ id: string }>;
}

// Thin Server Component: extracts route params on the server,
// then hands `id` to the Client Component which fetches via GraphQL.
export default async function HomeDetailPage({ params }: HomeDetailPageProps) {
  const { id } = await params;
  return <HomeDetail id={id} />;
}
