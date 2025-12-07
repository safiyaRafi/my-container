import React, { useState, useEffect, Suspense } from 'react';
import { init, loadRemote } from '@module-federation/enhanced/runtime';
import './index.css';

interface User {
  username: string;
  role: string;
}

interface MfeConfig {
  url: string;
  scope: string;
  module: string;
  type: string;
}

const App = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [mfeConfig, setMfeConfig] = useState<MfeConfig | null>(null);
  const [RemoteComponent, setRemoteComponent] = useState<React.ComponentType<{ token: string }> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch('http://localhost:4000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) throw new Error('Login failed');
      const data = await res.json();
      setToken(data.token);
      setUser(data.user);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setMfeConfig(null);
    setRemoteComponent(null);
    setUsername('');
    setPassword('');
  };

  useEffect(() => {
    if (token && user) {
      fetch('http://localhost:4000/api/config/mfe', {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((config: MfeConfig) => {
          setMfeConfig(config);
          loadMfe(config);
        })
        .catch((err) => setError('Failed to load MFE config: ' + err.message));
    }
  }, [token, user]);

  const loadMfe = async (config: MfeConfig) => {
    try {
      init({
        name: 'container',
        remotes: [
          {
            name: config.scope,
            entry: config.url,
          },
        ],
      });

      const module = await loadRemote(`${config.scope}/${config.module.replace('./', '')}`);

      // @ts-ignore
      if (module && module.default) {
        // @ts-ignore
        setRemoteComponent(() => module.default);
      } else {
        throw new Error('Remote module does not have a default export');
      }
    } catch (err: any) {
      console.error('Error loading remote:', err);
      setError('Failed to load remote MFE: ' + err.message);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-black py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 bg-gray-800/50 backdrop-blur-lg p-10 rounded-2xl shadow-2xl border border-gray-700/50">
          <div>
            <h2 className="mt-2 text-center text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
              Welcome Back
            </h2>
            <p className="mt-2 text-center text-sm text-gray-400">
              Sign in to access your dashboard
            </p>
          </div>
          <form className="mt-8 space-y-6" onSubmit={handleLogin}>
            <div className="rounded-md shadow-sm -space-y-px">
              <div className="mb-4">
                <label htmlFor="username" className="sr-only">Username</label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  className="appearance-none rounded-lg relative block w-full px-4 py-3 border border-gray-600 placeholder-gray-400 text-white bg-gray-700/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent focus:z-10 sm:text-sm transition-all duration-200"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="password" className="sr-only">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="appearance-none rounded-lg relative block w-full px-4 py-3 border border-gray-600 placeholder-gray-400 text-white bg-gray-700/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent focus:z-10 sm:text-sm transition-all duration-200"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-lg text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transform transition-all duration-200 hover:scale-[1.02] shadow-lg"
              >
                Sign in
              </button>
            </div>
          </form>
          {error && (
            <div className="bg-red-900/30 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg text-sm text-center">
              {error}
            </div>
          )}
          <div className="text-center text-xs text-gray-500">
            <p>Demo Credentials:</p>
            <p className="mt-1"><span className="font-mono text-indigo-400">admin</span> / <span className="font-mono text-indigo-400">admin123</span></p>
            <p><span className="font-mono text-cyan-400">user</span> / <span className="font-mono text-cyan-400">user123</span></p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors duration-200">
      <nav className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">RBAC Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700 dark:text-gray-300">
                {user?.username} <span className="text-xs bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full dark:bg-indigo-900 dark:text-indigo-200">{user?.role}</span>
              </span>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-md text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                {darkMode ? '☀️' : '🌙'}
              </button>
              <button
                onClick={handleLogout}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
            <span className="block sm:inline">{error}</span>
          </div>
        )}
        {RemoteComponent ? (
          <Suspense fallback={<div className="text-center py-10 text-gray-500 dark:text-gray-400">Loading MFE...</div>}>
            <RemoteComponent token={token} />
          </Suspense>
        ) : (
          <div className="text-center py-10 text-gray-500 dark:text-gray-400">Loading Dashboard...</div>
        )}
      </main>
    </div>
  );
};

export default App;
