import { FileText, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';

const sampleDocuments = [
  { name: 'contract1.pdf' },
  { name: 'legal_brief_final.pdf' },
  { name: 'nda_template_v2.pdf' },
  { name: 'terms_of_service_2024.pdf' },
  { name: 'privacy_policy.pdf' },
];

export function DocumentList() {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="font-headline text-xl">Loaded Documents</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow p-0">
        <ScrollArea className="h-full">
          <div className="p-6 pt-0">
            <ul className="space-y-2">
              {sampleDocuments.map((doc, index) => (
                <li key={index}>
                  <Button
                    variant="ghost"
                    className="w-full justify-between p-2 h-auto"
                  >
                    <div className="flex items-center w-full truncate">
                      <FileText className="h-5 w-5 mr-3 shrink-0 text-muted-foreground" />
                      <span className="flex-grow text-left truncate text-sm">{doc.name}</span>
                    </div>
                    <ChevronRight className="h-4 w-4 ml-2 shrink-0 text-muted-foreground" />
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
