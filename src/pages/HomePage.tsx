import { useNavigate } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  FileText,
  RotateCw,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { TransformTool } from '@/types';
import { formatDistanceToNow } from 'date-fns';

const TOOLS = [
  {
    id: 'rephrase' as TransformTool,
    name: 'Rephrase',
    description: 'Reword text while preserving meaning',
    icon: RotateCw,
  },
  {
    id: 'rewrite' as TransformTool,
    name: 'Rewrite',
    description: 'Transform with different structure',
    icon: FileText,
  },
  {
    id: 'refine' as TransformTool,
    name: 'Refine',
    description: 'Polish and improve clarity',
    icon: Sparkles,
  },
  {
    id: 'expand' as TransformTool,
    name: 'Expand',
    description: 'Add detail and depth',
    icon: ArrowUpRight,
  },
  {
    id: 'summarize' as TransformTool,
    name: 'Summarize',
    description: 'Condense to key points',
    icon: ArrowDownRight,
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { stats, vaultItems } = useApp();

  const recentItems = vaultItems.slice(0, 5);

  return (
    <div className="space-y-16">
      {/* Stats Grid */}
      <section>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 border shadow-sm hover:shadow-md transition-shadow">
            <div className="flex flex-col items-center text-center">
              <div className="text-6xl font-display font-bold text-foreground mb-2">
                {stats.vaultCount}
              </div>
              <div className="text-sm text-muted-foreground">Saved Prompts</div>
            </div>
          </Card>

          <Card className="p-6 border shadow-sm hover:shadow-md transition-shadow">
            <div className="flex flex-col items-center text-center">
              <div className="text-6xl font-display font-bold text-foreground mb-2">
                {stats.activeTools}
              </div>
              <div className="text-sm text-muted-foreground">Active Tools</div>
            </div>
          </Card>

          <Card className="p-6 border shadow-sm hover:shadow-md transition-shadow">
            <div className="flex flex-col items-center text-center">
              <div className="text-6xl font-display font-bold text-foreground mb-2">
                {stats.registryStatus ? '✓' : '✗'}
              </div>
              <div className="text-sm text-muted-foreground">
                Registry Status
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Quick Access Tools */}
      <section>
        <h2 className="text-3xl font-display font-semibold mb-8">
          Quick Access
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {TOOLS.map((tool) => (
            <Button
              key={tool.id}
              variant="outline"
              className="h-auto p-6 flex items-start gap-4 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all group"
              onClick={() => navigate(`/tools?tool=${tool.id}`)}
            >
              <div className="mt-1">
                <tool.icon className="h-6 w-6" />
              </div>
              <div className="flex-1 text-left">
                <div className="font-semibold text-base mb-1">{tool.name}</div>
                <div className="text-sm opacity-80">{tool.description}</div>
              </div>
            </Button>
          ))}
        </div>
      </section>

      {/* Recent Prompts */}
      {recentItems.length > 0 && (
        <section>
          <h2 className="text-3xl font-display font-semibold mb-8">
            Recent Prompts
          </h2>
          <Card className="divide-y border shadow-sm">
            {recentItems.map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(`/vault?highlight=${item.id}`)}
                className="w-full p-4 flex items-center gap-4 hover:bg-muted/50 transition-colors text-left"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary" className="text-xs">
                      {item.category}
                    </Badge>
                    <span className="text-xs text-muted-foreground font-mono">
                      {formatDistanceToNow(item.timestamp, { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm text-foreground line-clamp-2">
                    {item.transformedText}
                  </p>
                </div>
              </button>
            ))}
          </Card>
        </section>
      )}
    </div>
  );
}
