
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
export default function BackButton() {
    const navigate = useNavigate();
    const canGoBack = window.history.length > 1;
    return (
    <button disabled={!canGoBack} className='glass-button back-button' onClick={() => navigate(-1)}>
        <ArrowLeft  />
    </button>
  );
}