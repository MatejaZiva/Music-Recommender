import { createRoot } from 'react-dom/client';
import { useNavigate } from 'react-router-dom';
import  useStore  from '../store/store';
import { useState } from 'react';
import Friends from '../components/Friends';


const FriendsPage = () => {
  const navigate = useNavigate();
  const user = useStore((s) => s.user);
  return (
  <>
    <div>
      <Friends user_id={user?.id}/>
    </div>
  </>
  );
}

export default FriendsPage;