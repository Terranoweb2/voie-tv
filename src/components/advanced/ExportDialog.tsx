
'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Download, FileText, FileJson, FileCode } from 'lucide-react';
import { Conversation } from '@/types/chat';
import { exportService } from '@/lib/export-service';
import { toast } from 'sonner';

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversation: Conversation | null;
}

export function ExportDialog({ open, onOpenChange, conversation }: ExportDialogProps) {
  const [format, setFormat] = useState<'markdown' | 'json' | 'txt'>('markdown');

  const handleExport = () => {
    if (!conversation) return;

    try {
      exportService.exportConversation(conversation, format);
      toast.success(`Conversation exportée en ${format.toUpperCase()}`);
      onOpenChange(false);
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Erreur lors de l\'export');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Exporter la conversation</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <Label>Format d'export</Label>
          <RadioGroup value={format} onValueChange={(value: any) => setFormat(value)}>
            <div className="flex items-center space-x-2 p-3 rounded-lg border hover:bg-accent cursor-pointer">
              <RadioGroupItem value="markdown" id="markdown" />
              <Label htmlFor="markdown" className="flex items-center gap-2 cursor-pointer flex-1">
                <FileCode className="h-4 w-4" />
                <div>
                  <div className="font-semibold">Markdown</div>
                  <div className="text-xs text-muted-foreground">Format texte avec mise en forme</div>
                </div>
              </Label>
            </div>

            <div className="flex items-center space-x-2 p-3 rounded-lg border hover:bg-accent cursor-pointer">
              <RadioGroupItem value="json" id="json" />
              <Label htmlFor="json" className="flex items-center gap-2 cursor-pointer flex-1">
                <FileJson className="h-4 w-4" />
                <div>
                  <div className="font-semibold">JSON</div>
                  <div className="text-xs text-muted-foreground">Format structuré pour développeurs</div>
                </div>
              </Label>
            </div>

            <div className="flex items-center space-x-2 p-3 rounded-lg border hover:bg-accent cursor-pointer">
              <RadioGroupItem value="txt" id="txt" />
              <Label htmlFor="txt" className="flex items-center gap-2 cursor-pointer flex-1">
                <FileText className="h-4 w-4" />
                <div>
                  <div className="font-semibold">Texte brut</div>
                  <div className="text-xs text-muted-foreground">Format texte simple</div>
                </div>
              </Label>
            </div>
          </RadioGroup>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button onClick={handleExport} className="gap-2">
            <Download className="h-4 w-4" />
            Exporter
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
