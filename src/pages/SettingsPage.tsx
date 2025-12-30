import { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AIProvider } from '@/types';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/spinner';

const PROVIDERS: { id: AIProvider; name: string; models: string[] }[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    models: ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo'],
  },
  {
    id: 'anthropic',
    name: 'Anthropic',
    models: ['claude-3-opus', 'claude-3-sonnet', 'claude-3-haiku'],
  },
  {
    id: 'google',
    name: 'Google',
    models: ['gemini-pro', 'gemini-pro-vision'],
  },
];

export default function SettingsPage() {
  const { aiSettings, updateAISettings, testConnection } = useApp();
  const [isTesting, setIsTesting] = useState(false);
  const [provider, setProvider] = useState<AIProvider>(aiSettings.provider);
  const [model, setModel] = useState(aiSettings.model);
  const [apiKey, setApiKey] = useState(aiSettings.apiKey);

  const selectedProvider = PROVIDERS.find((p) => p.id === provider);

  const handleTest = async () => {
    if (!apiKey) {
      toast.error('Please enter an API key');
      return;
    }

    setIsTesting(true);
    const isConnected = await testConnection();
    setIsTesting(false);

    if (isConnected) {
      toast.success('Connection successful!');
    } else {
      toast.error('Connection failed. Please check your API key.');
    }
  };

  const handleSave = () => {
    updateAISettings({
      provider,
      model,
      apiKey,
      isConfigured: !!apiKey,
    });
    toast.success('Settings saved successfully!');
  };

  return (
    <div className="space-y-8">
      <h1 className="text-5xl font-display font-bold">Settings</h1>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Configuration Form */}
        <Card className="p-8">
          <h2 className="text-2xl font-display font-semibold mb-6">
            API Configuration
          </h2>

          <div className="space-y-6">
            {/* Provider */}
            <div className="space-y-2">
              <Label htmlFor="provider">AI Provider</Label>
              <Select
                value={provider}
                onValueChange={(v) => {
                  setProvider(v as AIProvider);
                  // Reset model when provider changes
                  const newProvider = PROVIDERS.find((p) => p.id === v);
                  if (newProvider) {
                    setModel(newProvider.models[0]);
                  }
                }}
              >
                <SelectTrigger id="provider">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROVIDERS.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Model */}
            <div className="space-y-2">
              <Label htmlFor="model">Model</Label>
              <Select value={model} onValueChange={setModel}>
                <SelectTrigger id="model">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {selectedProvider?.models.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* API Key */}
            <div className="space-y-2">
              <Label htmlFor="apiKey">API Key</Label>
              <Input
                id="apiKey"
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your API key"
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Your API key is stored locally and never sent to our servers.
              </p>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={handleTest}
                disabled={!apiKey || isTesting}
                className="flex-1"
              >
                {isTesting ? (
                  <>
                    <Spinner className="h-4 w-4 mr-2" />
                    Testing...
                  </>
                ) : (
                  'Test Connection'
                )}
              </Button>
              <Button onClick={handleSave} className="flex-1">
                Save Settings
              </Button>
            </div>
          </div>
        </Card>

        {/* Connection Status */}
        <Card className="p-8">
          <h2 className="text-2xl font-display font-semibold mb-6">
            Connection Status
          </h2>

          <div className="space-y-6">
            <div className="p-6 bg-muted rounded-lg space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Status</span>
                <div
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    aiSettings.isConnected
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                  }`}
                >
                  {aiSettings.isConnected ? 'Connected' : 'Not Connected'}
                </div>
              </div>

              {aiSettings.isConfigured && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Provider</span>
                    <span className="text-sm text-muted-foreground">
                      {
                        PROVIDERS.find((p) => p.id === aiSettings.provider)
                          ?.name
                      }
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Model</span>
                    <span className="text-sm text-muted-foreground font-mono">
                      {aiSettings.model}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">API Key</span>
                    <span className="text-sm text-muted-foreground font-mono">
                      {aiSettings.apiKey
                        ? `${aiSettings.apiKey.slice(0, 8)}...${aiSettings.apiKey.slice(-4)}`
                        : 'Not set'}
                    </span>
                  </div>
                </>
              )}
            </div>

            {!aiSettings.isConfigured && (
              <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                <p className="text-sm text-yellow-800 dark:text-yellow-300">
                  Please configure your API settings to start using the transformation tools.
                </p>
              </div>
            )}

            {aiSettings.isConfigured && !aiSettings.isConnected && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-sm text-red-800 dark:text-red-300">
                  Unable to connect to the API. Please check your API key and try testing the connection again.
                </p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Help Section */}
      <Card className="p-8">
        <h2 className="text-2xl font-display font-semibold mb-4">
          Getting Your API Key
        </h2>
        <div className="space-y-4 text-sm text-muted-foreground">
          <div>
            <strong className="text-foreground">OpenAI:</strong> Visit{' '}
            <a
              href="https://platform.openai.com/api-keys"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              platform.openai.com/api-keys
            </a>
          </div>
          <div>
            <strong className="text-foreground">Anthropic:</strong> Visit{' '}
            <a
              href="https://console.anthropic.com/settings/keys"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              console.anthropic.com/settings/keys
            </a>
          </div>
          <div>
            <strong className="text-foreground">Google:</strong> Visit{' '}
            <a
              href="https://makersuite.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              makersuite.google.com/app/apikey
            </a>
          </div>
        </div>
      </Card>
    </div>
  );
}
