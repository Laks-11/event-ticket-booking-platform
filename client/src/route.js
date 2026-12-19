import { useEffect, useState } from 'react';

const read = () => window.location.hash.slice(1) || '/';

export function useRoute() {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const update = () => { setRoute(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  const [path, query = ''] = route.split('?');
  return { path, params: new URLSearchParams(query) };
}

export const go = (path) => { window.location.hash = path; };
