import { Card, CardContent } from '../ui/card';

interface AiExplanationProps {
  text: string;
}

export function AiExplanation({ text }: AiExplanationProps) {
  return (
    <Card className="bg-primary/5 border-primary/20">
      <CardContent className="p-4">
        <p className="text-sm leading-relaxed text-foreground/90">{text}</p>
      </CardContent>
    </Card>
  );
}
