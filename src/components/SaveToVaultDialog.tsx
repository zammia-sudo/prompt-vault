import { useState } from 'react';
import { useApp } from '@/contexts/AppContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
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
import { TransformTool } from '@/types';
import { toast } from 'sonner';

interface SaveToVaultDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  originalText: string;
  transformedText: string;
  tool: TransformTool;
}

export default function SaveToVaultDialog({
  open,
  onOpenChange,
  originalText,
  transformedText,
  tool,
}: SaveToVaultDialogProps) {
  const { categories, addToVault } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [newCategory, setNewCategory] = useState('');
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  const handleSave = () => {
    const category = isCreatingNew ? newCategory : selectedCategory;
    
    if (!category) {
      toast.error('Please select or create a category');
      return;
    }

    addToVault({
      originalText,
      transformedText,
      tool,
      category,
    });

    toast.success('Saved to vault!');
    onOpenChange(false);
    
    // Reset state
    setSelectedCategory('');
    setNewCategory('');
    setIsCreatingNew(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">
            Save to Vault
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Category</Label>
            {!isCreatingNew ? (
              <div className="space-y-2">
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsCreatingNew(true)}
                  className="w-full"
                >
                  + Create New Category
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <Input
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="Enter category name"
                  autoFocus
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setIsCreatingNew(false);
                    setNewCategory('');
                  }}
                  className="w-full"
                >
                  Use Existing Category
                </Button>
              </div>
            )}
          </div>

          <div className="p-4 bg-muted rounded-lg space-y-2">
            <div className="text-sm text-muted-foreground">Preview</div>
            <p className="text-sm line-clamp-3">{transformedText}</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save to Vault</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
