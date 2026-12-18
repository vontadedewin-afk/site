import { queryOptions } from "@tanstack/react-query";
import { getSiteData } from "./site.functions";

export const siteQuery = queryOptions({
  queryKey: ["site"],
  queryFn: () => getSiteData(),
  staleTime: 10_000,
  refetchInterval: 30_000,
  refetchOnWindowFocus: true,
});
