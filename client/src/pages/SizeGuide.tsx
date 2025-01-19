import SizeCalculator from "@/components/SizeCalculator";
import { Card, CardContent } from "@/components/ui/card";

export default function SizeGuide() {
  return (
    <div className="pt-16">
      <h1 className="text-3xl font-bold mb-6">Size Guide</h1>
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardContent className="p-6">
            <SizeCalculator />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
