import { createRoot } from 'react-dom/client';
import SearchResults from '../components/SearchResults';
import { useSearchParams } from 'react-router-dom';
import Playback from '../components/main_components/Playback'
import Sidebar from '../components/main_components/Sidebar'
import Search from '../components/main_components/Search';
import { useTranslation } from "react-i18next";


const SearchPage = () => {
  const [params] = useSearchParams();
  
  const {t} = useTranslation(); 
  const query = params.get("name");
  const section = params.get("section"); 
    return (
  <>
  <div>{t("Rezultati pretrage:")}</div>
    <SearchResults query={query} section={section} />
  </>
  )
}

export default SearchPage;