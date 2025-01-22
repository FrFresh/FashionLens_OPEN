import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, Image as ImageIcon } from "lucide-react";

export default function StyleAnalysis() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyzeStyle = async () => {
    if (!selectedImage) return;

    const formData = new FormData();
    formData.append('image', selectedImage);

    try {
      const response = await fetch('/api/style-analysis', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to analyze style');
      }

      const result = await response.json();
      // Handle the analysis result
      console.log(result);
    } catch (error) {
      console.error('Error analyzing style:', error);
    }
  };

  return (
    <div className="pt-16 container mx-auto px-4">
      <h1 className="text-3xl font-bold mb-6">Style Analysis</h1>
      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-6">
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-semibold mb-2">Upload Your Style Image</h2>
              <p className="text-muted-foreground mb-4">
                Upload a photo of your outfit or style inspiration to get personalized recommendations
              </p>
            </div>

            <div className="border-2 border-dashed rounded-lg p-8 text-center">
              {previewUrl ? (
                <div className="space-y-4">
                  <div className="relative aspect-square max-w-sm mx-auto">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="rounded-lg object-cover w-full h-full"
                    />
                  </div>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setSelectedImage(null);
                      setPreviewUrl(null);
                    }}
                  >
                    Remove Image
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="mx-auto w-12 h-12 text-muted-foreground">
                    <ImageIcon className="w-full h-full" />
                  </div>
                  <div>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                      id="image-upload"
                    />
                    <Button asChild variant="outline">
                      <label htmlFor="image-upload" className="cursor-pointer">
                        <Upload className="w-4 h-4 mr-2" />
                        Choose Image
                      </label>
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Supported formats: JPG, PNG
                  </p>
                </div>
              )}
            </div>

            <Button 
              className="w-full" 
              size="lg"
              disabled={!selectedImage}
              onClick={handleAnalyzeStyle}
            >
              Analyze My Style
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
