import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, Image as ImageIcon, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface StyleAnalysis {
  dominantColors: string[];
  styleCategories: string[];
  recommendations: any[];
}

export default function StyleAnalysis() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<StyleAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setError(null); // Clear any previous errors
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          variant: "destructive",
          title: "File too large",
          description: "Please select an image under 5MB"
        });
        return;
      }

      if (!file.type.startsWith('image/')) {
        toast({
          variant: "destructive",
          title: "Invalid file type",
          description: "Please select an image file"
        });
        return;
      }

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

    setIsAnalyzing(true);
    setError(null);
    const formData = new FormData();
    formData.append('image', selectedImage);

    try {
      console.log("Sending image for analysis...");
      const response = await fetch('/api/style-analysis', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to analyze style');
      }

      if (!data.success) {
        throw new Error(data.message || 'Analysis failed');
      }

      console.log("Analysis result:", data);
      setAnalysisResult(data.analysis);
      toast({
        title: "Analysis Complete",
        description: "Your style has been analyzed successfully!"
      });
    } catch (error: any) {
      console.error('Error analyzing style:', error);
      setError(error.message || 'Failed to analyze style. Please try again.');
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to analyze style. Please try again."
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Style Analysis</h1>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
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
                        setAnalysisResult(null);
                        setError(null);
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
                      Supported formats: JPG, PNG (max 5MB)
                    </p>
                  </div>
                )}
              </div>

              {error && (
                <div className="text-red-500 text-sm text-center">
                  {error}
                </div>
              )}

              <Button 
                className="w-full" 
                size="lg"
                disabled={!selectedImage || isAnalyzing}
                onClick={handleAnalyzeStyle}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  "Analyze My Style"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {analysisResult && (
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">Style Analysis Results</h2>

              <div className="space-y-6">
                <div>
                  <h3 className="font-medium mb-2">Dominant Colors</h3>
                  <div className="flex gap-2">
                    {analysisResult.dominantColors.map((color, index) => (
                      <div
                        key={index}
                        className="w-8 h-8 rounded-full border"
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-medium mb-2">Style Categories</h3>
                  <div className="flex flex-wrap gap-2">
                    {analysisResult.styleCategories.map((category, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-secondary rounded-full text-sm"
                      >
                        {category}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-medium mb-4">Recommended Items</h3>
                  <div className="grid gap-4">
                    {analysisResult.recommendations.map((product, index) => (
                      <Card key={index}>
                        <CardContent className="p-4">
                          <div className="flex gap-4">
                            <div className="w-20 h-20 relative rounded overflow-hidden">
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                className="object-cover absolute inset-0 w-full h-full"
                              />
                            </div>
                            <div>
                              <h4 className="font-medium">{product.name}</h4>
                              <p className="text-sm text-muted-foreground">{product.brand}</p>
                              <p className="text-sm font-medium mt-1">${product.price}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}