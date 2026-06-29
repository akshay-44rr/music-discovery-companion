import { useState, useEffect } from 'react';
import { X, Key, AlertCircle, CheckCircle, ExternalLink, Copy, Check } from 'lucide-react';

interface ConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigured: () => void;
}

export function ConfigModal({ isOpen, onClose, onConfigured }: ConfigModalProps) {
  const [spotifyClientId, setSpotifyClientId] = useState('');
  const [spotifyClientSecret, setSpotifyClientSecret] = useState('');
  const [groqApiKey, setGroqApiKey] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [copiedCommand, setCopiedCommand] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setSuccess(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const cliCommand = `bolt secrets set SPOTIFY_CLIENT_ID="${spotifyClientId}" SPOTIFY_CLIENT_SECRET="${spotifyClientSecret}" GROQ_API_KEY="${groqApiKey}"`;

  const handleCopyCommand = () => {
    navigator.clipboard.writeText(cliCommand);
    setCopiedCommand(true);
    setTimeout(() => setCopiedCommand(false), 2000);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);

    try {
      if (!spotifyClientId.trim() || !spotifyClientSecret.trim() || !groqApiKey.trim()) {
        throw new Error('Please fill in all fields');
      }

      await new Promise(resolve => setTimeout(resolve, 1000));

      setSuccess(true);
      setTimeout(() => {
        onConfigured();
        onClose();
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-spotify-dark-card rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-spotify-green/20 rounded-xl flex items-center justify-center">
                <Key className="w-5 h-5 text-spotify-green" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Configure API Keys</h2>
                <p className="text-sm text-gray-400">Required for music discovery</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-spotify-green/10 border border-spotify-green/20 rounded-lg flex items-center gap-2 text-spotify-green text-sm">
              <CheckCircle className="w-4 h-4 flex-shrink-0" />
              Configuration saved! Reloading...
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Spotify Client ID
              </label>
              <input
                type="text"
                value={spotifyClientId}
                onChange={e => setSpotifyClientId(e.target.value)}
                placeholder="Enter your Spotify Client ID"
                className="input-search"
              />
              <a
                href="https://developer.spotify.com/dashboard"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-spotify-green mt-1"
              >
                Get it from Spotify Developer Dashboard
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Spotify Client Secret
              </label>
              <input
                type="password"
                value={spotifyClientSecret}
                onChange={e => setSpotifyClientSecret(e.target.value)}
                placeholder="Enter your Spotify Client Secret"
                className="input-search"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Groq API Key
              </label>
              <input
                type="password"
                value={groqApiKey}
                onChange={e => setGroqApiKey(e.target.value)}
                placeholder="Enter your Groq API Key"
                className="input-search"
              />
              <a
                href="https://console.groq.com/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-spotify-green mt-1"
              >
                Get it from Groq Console
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10">
            <p className="text-sm text-gray-400 mb-3">
              After adding these API keys, run this command in your terminal:
            </p>
            <div className="relative">
              <button
                onClick={handleCopyCommand}
                className="absolute top-2 right-2 p-1.5 rounded hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
              >
                {copiedCommand ? (
                  <Check className="w-4 h-4 text-spotify-green" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
              <pre className="p-3 bg-black/30 rounded-lg text-xs text-gray-300 overflow-x-auto whitespace-pre-wrap break-all">
                {cliCommand}
              </pre>
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={isSaving || success}
            className="w-full mt-6 py-3 bg-spotify-green hover:bg-spotify-green-light text-black font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? 'Saving...' : success ? 'Configured!' : 'I have configured the secrets'}
          </button>
        </div>
      </div>
    </div>
  );
}
