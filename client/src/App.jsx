import { useState } from 'react';
import { go, useRoute } from './route';
import { readSession, saveToken } from './api';
import Landing from './pages/Landing.jsx';
import Events from './pages/Events.jsx';
import EventDetails from './pages/EventDetails.jsx';
import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Admin from './pages/Admin.jsx';

const NavLink = ({ to, children }) => (
  <a href={`#${to}`} className="rounded-lg px-3 py-2 font-medium hover:bg-white/10">{children}</a>
);

export default function App() {
  const [session, setSession] = useState(() => readSession());
  const { path, params } = useRoute();
  const [, section, id] = path.split('/');

  const signIn = (token) => { saveToken(token); setSession(readSession(token)); go('/dashboard'); };
  const signOut = () => { saveToken(''); setSession(null); go('/'); };

  let page;
  if (section === 'events' && id) page = <EventDetails id={id} session={session} />;
  else if (section === 'events') page = <Events params={params} />;
  else if (section === 'login') page = <Auth onSignIn={signIn} />;
  else if (section === 'dashboard') page = <Dashboard session={session} />;
  else if (section === 'admin') page = <Admin session={session} />;
  else page = <Landing />;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-navy text-white">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-1 px-4 py-3">
          <a href="#/" className="mr-auto text-2xl font-extrabold tracking-tight">
            Enc<span className="text-ember">o</span>re
          </a>
          <NavLink to="/events">Events</NavLink>
          {session && <NavLink to="/dashboard">My tickets</NavLink>}
          {session?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
          {session
            ? <button className="btn-accent" onClick={signOut}>Log out</button>
            : <a className="btn-accent" href="#/login">Log in</a>}
        </nav>
      </header>
      <main className="flex-1">{page}</main>
      <footer className="bg-navy py-6 text-center text-sm text-lavender-deep">
        Encore · A portfolio project built with React, Express and SQLite
      </footer>
    </div>
  );
}
