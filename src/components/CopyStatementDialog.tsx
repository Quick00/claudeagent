'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { copyText } from '@/lib/clipboard';

/** A statement a blocked account copies and posts in lgd-talks to ask for its access back. */
export default function CopyStatementDialog({
  open,
  onOpenChange,
  title,
  statement,
  copyLabel,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  statement: string;
  copyLabel: string;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (await copyText(statement)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error('Could not copy — select the text manually');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Then paste it in the lgd-talks chat.</DialogDescription>
        </DialogHeader>
        <blockquote className="rounded-lg border bg-muted px-4 py-3 text-sm leading-relaxed select-all">
          {statement}
        </blockquote>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button onClick={copy}>
            {copied ? <Check /> : <Copy />}
            {copied ? 'Copied' : copyLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
