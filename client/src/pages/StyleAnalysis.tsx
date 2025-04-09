import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, Image as ImageIcon, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ClassicStyleAnalysis {
  dominantColors: string[];
  styleCategories: string[];
  recommendations: any[];
  detailedAnalysis?: string; // Added for the narrative style analysis
}

interface FormattedStyleAnalysis {
  colorPalette: string[];
  fit: string;
  aesthetic: string;
  gender?: string; // "male", "female", or "ambiguous"
}

export default function StyleAnalysis() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [classicAnalysisResult, setClassicAnalysisResult] = useState<ClassicStyleAnalysis | null>(null);
  const [formattedAnalysisResult, setFormattedAnalysisResult] = useState<FormattedStyleAnalysis | null>(null);
  const [analysisMode, setAnalysisMode] = useState<"classic" | "formatted">("formatted"); // Default to new format
  const [error, setError] = useState<string | null>(null);
  const [recommendedItems, setRecommendedItems] = useState<any[]>([]);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false);
  const { toast } = useToast();

  // Effect to fetch product recommendations based on the latest analysis results
  useEffect(() => {
    if (!formattedAnalysisResult && !classicAnalysisResult) return;
    
    // Determine which analysis result to use
    const analysisResults = analysisMode === 'formatted' 
      ? formattedAnalysisResult 
      : classicAnalysisResult;
      
    if (!analysisResults) return;
    
    async function fetchRecommendations() {
      setIsLoadingRecommendations(true);
      
      try {
        console.log("Fetching dynamic product recommendations for new image analysis...");
        
        // Extract the relevant data based on analysis mode
        let colors: string[] = [];
        let styleCategories: string[] = [];
        let gender = 'ambiguous';
        
        if (analysisMode === 'formatted') {
          colors = formattedAnalysisResult?.colorPalette || [];
          styleCategories = [formattedAnalysisResult?.aesthetic || ''].filter(Boolean);
          gender = formattedAnalysisResult?.gender || 'ambiguous';
        } else {
          colors = classicAnalysisResult?.dominantColors || [];
          styleCategories = classicAnalysisResult?.styleCategories || [];
          // Classic analysis doesn't have gender, default to ambiguous
        }
        
        if (colors.length === 0 && styleCategories.length === 0) {
          throw new Error("No style data available to make recommendations");
        }

        // Call the APIs to get recommendations
        const params = new URLSearchParams();
        colors.forEach(color => params.append('colors[]', color));
        styleCategories.forEach(category => params.append('categories[]', category));
        params.append('gender', gender);
        
        const response = await fetch(`/api/recommendations?${params.toString()}`);
        
        if (!response.ok) {
          throw new Error("Failed to fetch recommendations");
        }
        
        const data = await response.json();
        
        // Clear old recommendations and set new ones
        setRecommendedItems(data.recommendations || []);
        
        // If in classic mode, also update the classicAnalysisResult
        if (analysisMode === 'classic' && classicAnalysisResult) {
          setClassicAnalysisResult({
            ...classicAnalysisResult,
            recommendations: data.recommendations || []
          });
        }
        
      } catch (error: any) {
        console.error("Error fetching recommendations:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to fetch personalized product recommendations."
        });
        setRecommendedItems([]);
      } finally {
        setIsLoadingRecommendations(false);
      }
    }
    
    fetchRecommendations();
  }, [formattedAnalysisResult, classicAnalysisResult, analysisMode, toast]);
  
  // Clear recommendations when image is removed
  useEffect(() => {
    if (!selectedImage && !previewUrl) {
      setRecommendedItems([]);
      
      // If in classic mode, also clear the recommendations in classicAnalysisResult
      if (classicAnalysisResult) {
        setClassicAnalysisResult({
          ...classicAnalysisResult,
          recommendations: []
        });
      }
    }
  }, [selectedImage, previewUrl, classicAnalysisResult]);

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

  // Function to analyze the last uploaded image
  const analyzeLastUploadedImage = async () => {
    try {
      setIsAnalyzing(true);
      setError(null);
      setClassicAnalysisResult(null);
      setFormattedAnalysisResult(null);
      
      console.log("Analyzing last uploaded image...");
      
      const response = await fetch('/api/style-analysis/last-image');
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'No previous image found');
      }
      
      const data = await response.json();
      console.log("Last image analysis result:", data);
      
      // Set the formatted analysis result
      setFormattedAnalysisResult(data);
      setAnalysisMode('formatted'); // Switch to formatted view
      
      toast({
        title: "Analysis Complete",
        description: "Last uploaded image analysis completed successfully!"
      });
    } catch (error: any) {
      console.error('Error analyzing last image:', error);
      setError(error.message || 'Failed to analyze last uploaded image.');
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No previous image found or analysis failed."
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnalyzeStyle = async () => {
    if (!selectedImage) return;

    setIsAnalyzing(true);
    setError(null);
    setClassicAnalysisResult(null);
    setFormattedAnalysisResult(null);
    
    const formData = new FormData();
    formData.append('image', selectedImage);

    try {
      console.log(`Sending image for ${analysisMode} style analysis...`);
      
      // Use different endpoints based on analysis mode
      const endpoint = analysisMode === 'formatted' 
        ? '/api/style-analysis/formatted' 
        : '/api/style-analysis';
      
      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error((data.message || data.fit || 'Failed to analyze style'));
      }

      console.log("Analysis result:", data);
      
      // Store results in the appropriate state based on mode
      if (analysisMode === 'formatted') {
        setFormattedAnalysisResult(data);
      } else {
        // For classic mode, the API returns a wrapper with success property
        if (!data.success) {
          throw new Error(data.message || 'Analysis failed');
        }
        
        // Extract both the analysis object and the detailed narrative analysis
        const analysisResult = {
          ...data.analysis,
          detailedAnalysis: data.detailedAnalysis || data.analysis.detailedAnalysis
        };
        
        setClassicAnalysisResult(analysisResult);
      }
      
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
                  Upload a photo of your outfit or style inspiration to get personalized analysis
                </p>
              </div>

              {/* Analysis Mode Selection */}
              <Tabs 
                value={analysisMode} 
                onValueChange={(value) => setAnalysisMode(value as "classic" | "formatted")}
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="formatted">Structured Analysis</TabsTrigger>
                  <TabsTrigger value="classic">Detailed Analysis</TabsTrigger>
                </TabsList>
              </Tabs>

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
                        setClassicAnalysisResult(null);
                        setFormattedAnalysisResult(null);
                        setRecommendedItems([]);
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
                    
                    <div className="mt-4">
                      <Button 
                        variant="outline"
                        onClick={analyzeLastUploadedImage}
                        disabled={isAnalyzing}
                      >
                        Use Last Uploaded Image
                      </Button>
                    </div>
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
                  `Analyze My Style (${analysisMode === 'formatted' ? 'Structured' : 'Detailed'})`
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Display results based on analysis mode */}
        {formattedAnalysisResult && analysisMode === 'formatted' && (
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">Style Analysis Results</h2>

              <div className="space-y-8">
                <div>
                  <h3 className="font-medium mb-3">Color Palette</h3>
                  <div className="flex flex-wrap gap-2">
                    {formattedAnalysisResult.colorPalette.map((color: string, index: number) => (
                      <div key={index} className="flex flex-col items-center">
                        <div
                          className="w-10 h-10 rounded-full border"
                          style={{ backgroundColor: color.toLowerCase() }}
                          title={color}
                        />
                        <span className="text-xs mt-1">{color}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-medium mb-2">Fit Description</h3>
                  <div className="bg-muted p-3 rounded">
                    <p>{formattedAnalysisResult.fit}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-medium mb-2">Style Aesthetic</h3>
                  <div className="bg-muted p-3 rounded">
                    <p>{formattedAnalysisResult.aesthetic}</p>
                  </div>
                </div>
                
                {formattedAnalysisResult.gender && (
                  <div>
                    <h3 className="font-medium mb-2">Detected Gender</h3>
                    <div className="bg-muted p-3 rounded">
                      <p className="capitalize">{formattedAnalysisResult.gender || 'Ambiguous'}</p>
                    </div>
                  </div>
                )}
                
                <div>
                  <h3 className="font-medium mb-4">Personalized Recommendations</h3>
                  {isLoadingRecommendations ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                      <span className="ml-2">Finding products to match your style...</span>
                    </div>
                  ) : recommendedItems.length > 0 ? (
                    <div className="grid gap-4">
                      {recommendedItems.map((product: any, index: number) => (
                        <Card key={index}>
                          <CardContent className="p-4">
                            <div className="flex gap-4">
                              <div className="w-24 h-32 relative rounded overflow-hidden bg-gray-100">
                                {product.imageUrl ? (
                                  <img
                                    src={product.imageUrl}
                                    alt={product.name}
                                    className="object-cover absolute inset-0 w-full h-full"
                                  />
                                ) : (
                                  <div className="flex items-center justify-center h-full w-full text-gray-400">
                                    <ImageIcon size={24} />
                                  </div>
                                )}
                              </div>
                              <div className="flex flex-col flex-1">
                                <h4 className="font-medium line-clamp-2">{product.name}</h4>
                                <p className="text-sm text-muted-foreground">{product.brand}</p>
                                <p className="text-sm font-medium mt-1">{product.price}</p>
                                {product.description && (
                                  <p className="text-xs text-muted-foreground mt-2 line-clamp-3">
                                    {product.description}
                                  </p>
                                )}
                                {product.tags && product.tags.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-2">
                                    {product.tags.map((tag: string, tagIndex: number) => (
                                      <span
                                        key={tagIndex}
                                        className="px-2 py-0.5 bg-secondary rounded-full text-xs"
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground border border-dashed rounded-lg">
                      <p>No product recommendations found for this style.</p>
                      <p className="text-sm mt-2">Try uploading a different image or adjusting the analysis mode.</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {classicAnalysisResult && analysisMode === 'classic' && (
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">Style Analysis Results</h2>

              <div className="space-y-6">
                {/* Narrative Style Analysis */}
                {classicAnalysisResult.detailedAnalysis && (
                  <div className="mb-8">
                    <h3 className="font-medium mb-3">Professional Style Assessment</h3>
                    <div className="prose prose-sm max-w-none">
                      {classicAnalysisResult.detailedAnalysis.split('\n\n').map((paragraph, idx) => (
                        <p key={idx} className="mb-4 text-justify leading-relaxed">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="font-medium mb-2">Dominant Colors</h3>
                  <div className="flex flex-wrap gap-2">
                    {classicAnalysisResult.dominantColors.map((color: string, index: number) => (
                      <div key={index} className="flex flex-col items-center">
                        <div
                          className="w-10 h-10 rounded-full border"
                          style={{ backgroundColor: color }}
                          title={color}
                        />
                        <span className="text-xs mt-1">{color}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-medium mb-2">Style Categories</h3>
                  <div className="flex flex-wrap gap-2">
                    {classicAnalysisResult.styleCategories.map((category: string, index: number) => (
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
                  {classicAnalysisResult.recommendations.length > 0 ? (
                    <div className="grid gap-4">
                      {classicAnalysisResult.recommendations.map((product: any, index: number) => (
                        <Card key={index}>
                          <CardContent className="p-4">
                            <div className="flex gap-4">
                              <div className="w-24 h-32 relative rounded overflow-hidden bg-gray-100">
                                {product.imageUrl ? (
                                  <img
                                    src={product.imageUrl}
                                    alt={product.name}
                                    className="object-cover absolute inset-0 w-full h-full"
                                  />
                                ) : (
                                  <div className="flex items-center justify-center h-full w-full text-gray-400">
                                    <ImageIcon size={24} />
                                  </div>
                                )}
                              </div>
                              <div className="flex flex-col flex-1">
                                <h4 className="font-medium line-clamp-2">{product.name}</h4>
                                <p className="text-sm text-muted-foreground">{product.brand}</p>
                                <p className="text-sm font-medium mt-1">{typeof product.price === 'object' ? 
                                  `$${product.price.current || product.price.value || '299.99'}` : 
                                  product.price}</p>
                                {product.description && (
                                  <p className="text-xs text-muted-foreground mt-2 line-clamp-3">
                                    {product.description}
                                  </p>
                                )}
                                {product.tags && product.tags.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-2">
                                    {product.tags.map((tag: string, tagIndex: number) => (
                                      <span
                                        key={tagIndex}
                                        className="px-2 py-0.5 bg-secondary rounded-full text-xs"
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No product recommendations found for this style.</p>
                      <p className="text-sm mt-2">Try uploading a different image or adjusting the analysis mode.</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}