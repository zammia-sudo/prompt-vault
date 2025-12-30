import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Copy, Save, Check } from 'lucide-react';
import { toast } from 'sonner';
import { TransformTool, TransformResult } from '@/types';
import { Spinner } from '@/components/ui/spinner';
import SaveToVaultDialog from '@/components/SaveToVaultDialog';

const TOOLS: { id: TransformTool; name: string }[] = [
  { id: 'rephrase', name: 'Rephrase' },
  { id: 'rewrite', name: 'Rewrite' },
  { id: 'refine', name: 'Refine' },
  { id: 'expand', name: 'Expand' },
  { id: 'summarize', name: 'Summarize' },
];

const MAX_CHARS = 5000;
const WARNING_THRESHOLD = 4500;

export default function ToolsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { aiSettings } = useApp();
  
  const [selectedTool, setSelectedTool] = useState<TransformTool>(
    (searchParams.get('tool') as TransformTool) || 'rephrase'
  );
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<TransformResult[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [selectedResult, setSelectedResult] = useState<string>('');

  const charCount = inputText.length;
  const isOverLimit = charCount > MAX_CHARS;
  const isNearLimit = charCount >= WARNING_THRESHOLD;

  useEffect(() => {
    const tool = searchParams.get('tool') as TransformTool;
    if (tool && TOOLS.some(t => t.id === tool)) {
      setSelectedTool(tool);
    }
  }, [searchParams]);

  const handleToolChange = (tool: string) => {
    setSelectedTool(tool as TransformTool);
    setSearchParams({ tool });
  };

  const handleTransform = async () => {
    if (!aiSettings.isConnected) {
      toast.error('API not connected. Please configure settings.');
      return;
    }

    setIsLoading(true);
    setResults([]);

    // Simulate API call with mock results
    await new Promise(resolve => setTimeout(resolve, 2000));

    const mockResults: TransformResult[] = [
      {
        index: 0,
        text: generateMockTransformation(inputText, selectedTool, 1),
      },
      {
        index: 1,
        text: generateMockTransformation(inputText, selectedTool, 2),
      },
      {
        index: 2,
        text: generateMockTransformation(inputText, selectedTool, 3),
      },
    ];

    // Stagger animation
    for (let i = 0; i < mockResults.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 100));
      setResults(prev => [...prev, mockResults[i]]);
    }

    setIsLoading(false);
  };

  const handleCopy = async (text: string, index: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleSave = (text: string) => {
    setSelectedResult(text);
    setSaveDialogOpen(true);
  };

  return (
    <div className="space-y-8">
      <h1 className="text-5xl font-display font-bold">Transform Text</h1>

      {/* Tool Selector */}
      <Tabs value={selectedTool} onValueChange={handleToolChange}>
        <TabsList className="h-12 bg-muted">
          {TOOLS.map((tool) => (
            <TabsTrigger
              key={tool.id}
              value={tool.id}
              className="data-[state=active]:bg-background data-[state=active]:shadow-sm"
            >
              {tool.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {TOOLS.map((tool) => (
          <TabsContent key={tool.id} value={tool.id} className="space-y-6 mt-8">
            {/* Input Zone */}
            <div className="relative">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium">Input Text</label>
                <div className="flex items-center gap-4">
                  <span
                    className={`text-sm font-mono ${
                      isOverLimit
                        ? 'text-destructive'
                        : isNearLimit
                        ? 'text-yellow-600'
                        : 'text-muted-foreground'
                    }`}
                  >
                    {charCount} / {MAX_CHARS}
                  </span>
                  {inputText && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setInputText('')}
                    >
                      Clear
                    </Button>
                  )}
                </div>
              </div>
              <Textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`Paste or type text to ${tool.name.toLowerCase()}...`}
                className={`min-h-[200px] text-base resize-none ${
                  isOverLimit
                    ? 'border-destructive focus-visible:ring-destructive'
                    : isNearLimit
                    ? 'border-yellow-500 focus-visible:ring-yellow-500'
                    : ''
                }`}
              />
            </div>

            {/* Transform Button */}
            <Button
              onClick={handleTransform}
              disabled={!inputText.trim() || isOverLimit || isLoading || !aiSettings.isConnected}
              className="w-full h-12 text-base font-semibold"
              size="lg"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <Spinner className="h-4 w-4" />
                  Transforming...
                </span>
              ) : (
                `Transform with ${tool.name}`
              )}
            </Button>

            {/* Results Grid */}
            {results.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-2xl font-display font-semibold">Results</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {results.map((result) => (
                    <Card
                      key={result.index}
                      className="p-6 border shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
                    >
                      <div className="space-y-4">
                        <p className="text-base leading-relaxed min-h-[120px]">
                          {result.text}
                        </p>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCopy(result.text, result.index)}
                            className="flex-1"
                          >
                            {copiedIndex === result.index ? (
                              <>
                                <Check className="h-4 w-4 mr-2" />
                                Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="h-4 w-4 mr-2" />
                                Copy
                              </>
                            )}
                          </Button>
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => handleSave(result.text)}
                            className="flex-1"
                          >
                            <Save className="h-4 w-4 mr-2" />
                            Save
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>

      <SaveToVaultDialog
        open={saveDialogOpen}
        onOpenChange={setSaveDialogOpen}
        originalText={inputText}
        transformedText={selectedResult}
        tool={selectedTool}
      />
    </div>
  );
}

// Mock transformation function
function generateMockTransformation(
  text: string,
  tool: TransformTool,
  variant: number
): string {
  const prefix = {
    rephrase: ['Restated version:', 'Alternative wording:', 'Rephrased:'],
    rewrite: ['Restructured version:', 'Rewritten text:', 'New structure:'],
    refine: ['Polished version:', 'Refined text:', 'Improved:'],
    expand: ['Expanded version:', 'Detailed text:', 'Elaborated:'],
    summarize: ['Summary:', 'Condensed version:', 'Key points:'],
  };

  return `${prefix[tool][variant - 1]} ${text.slice(0, 100)}... (This is a mock transformation. Connect your API to see real results.)`;
}
