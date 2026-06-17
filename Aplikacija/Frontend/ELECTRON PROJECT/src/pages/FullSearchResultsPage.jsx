import { useSearchParams } from "react-router-dom";
import SearchResults from "../components/SearchResults";

const FullSearchResultsPage = () => {
  const [params] = useSearchParams();

  const query = params.get("name");
  const section = params.get("section");

  return (
    <SearchResults
      query={query}
      section={section}
    />
  );
};

export default FullSearchResultsPage;