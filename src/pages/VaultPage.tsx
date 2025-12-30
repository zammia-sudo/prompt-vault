import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Search, X, Copy, Trash2 } from 'lucide-react';
import { VaultItem } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

export default function VaultPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { vaultItems, categories, deleteFromVault } = useApp();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
  const [selectedItem, setSelectedItem] = useState<VaultItem | null>(null);

  // Handle highlight from URL
  useEffect(() => {
    const highlightId = searchParams.get('highlight');
    if (highlightId) {
      const item = vaultItems.find(i => i.id === highlightId);
      if (item) {
        setSelectedItem(item);
        // Remove highlight param
        setSearchParams({});
      }
    }
  }, [searchParams, vaultItems, setSearchParams]);

  // Filter and sort items
  const filteredItems = vaultItems
    .filter((item) => {
      const matchesSearch = 
        item.originalText.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.transformedText.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = 
        selectedCategory === 'all' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return b.timestamp - a.timestamp;
      return a.timestamp - b.timestamp;
    });

  const handleClear = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSortBy('newest');
  };

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const handleDelete = (id: string) => {
    deleteFromVault(id);
    setSelectedItem(null);
    toast.success('Item deleted from vault');
  };

  return (
    <div className="space-y-8">
      <h1 className="text-5xl font-display font-bold">Vault</h1>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vault..."
            className="pl-9"
          />
        </div>

        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full md:w-[200px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sortBy} onValueChange={(v) => setSortBy(v as 'newest' | 'oldest')}>
          <SelectTrigger className="w-full md:w-[200px]">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="oldest">Oldest First</SelectItem>
          </SelectContent>
        </Select>

        <Button variant="outline" onClick={handleClear}>
          Clear All
        </Button>
      </div>

      {/* Vault Grid */}
      {filteredItems.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">
            {vaultItems.length === 0
              ? 'Your vault is empty. Start transforming text to save items here.'
              : 'No items match your filters.'}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => (
            <Card
              key={item.id}
              className="p-6 border shadow-sm hover:shadow-md transition-all cursor-pointer"
              onClick={() => setSelectedItem(item)}
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {item.category}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {item.tool}
                  </Badge>
                </div>

                <p className="text-sm text-foreground line-clamp-4">
                  {item.transformedText}
                </p>

                <div className="pt-2 border-t">
                  <span className="text-xs text-muted-foreground font-mono">
                    {formatDistanceToNow(item.timestamp, { addSuffix: true })}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* View Modal */}
      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="max-w-[900px] max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display flex items-center gap-3">
              <Badge variant="secondary">{selectedItem?.category}</Badge>
              <Badge variant="outline">{selectedItem?.tool}</Badge>
            </DialogTitle>
          </DialogHeader>

          <div className="grid md:grid-cols-2 gap-6 overflow-auto">
            {/* Original Text */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-muted-foreground">
                Original
              </h3>
              <div className="p-4 bg-muted rounded-lg min-h-[200px]">
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {selectedItem?.originalText}
                </p>
              </div>
            </div>

            {/* Transformed Text */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold">Transformed</h3>
              <div className="p-4 bg-primary/5 rounded-lg min-h-[200px]">
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {selectedItem?.transformedText}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t">
            <span className="text-sm text-muted-foreground font-mono">
              {selectedItem &&
                formatDistanceToNow(selectedItem.timestamp, { addSuffix: true })}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(selectedItem?.transformedText || '')}
              >
                <Copy className="h-4 w-4 mr-2" />
                Copy
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => selectedItem && handleDelete(selectedItem.id)}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
