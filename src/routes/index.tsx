import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { productsQuery } from "@/lib/shop";
import { siteContentQuery } from "@/lib/site-content";
import { SitePage } from "@/components/site/SitePage";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CLUTCH — Built Different | UES Mesh Shorts" },
      { name: "description", content: "CLUTCH Drop 01: the Upper East Side mapped across mesh basketball shorts. 30 pieces. One run. No restocks." },
      { property: "og:title", content: "CLUTCH — Built Different" },
      { property: "og:description", content: "UES map mesh basketball shorts. 30 pieces. One run. No restocks." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(siteContentQuery), context.queryClient.ensureQueryData(productsQuery)]),
  component: Index,
});

function Index() {
  const qc = useQueryClient();
  const { data: c } = useSuspenseQuery(siteContentQuery);
  const { data: products } = useSuspenseQuery(productsQuery);
  return <SitePage c={c} products={products} onOrdered={() => qc.invalidateQueries({ queryKey: productsQuery.queryKey })} />;
}
